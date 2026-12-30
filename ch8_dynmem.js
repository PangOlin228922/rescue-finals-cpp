// =========================================================================
// 模式 4：Ch8（下）動態記憶體配置 (malloc/free)、指標陣列與雙重指標 (int **)
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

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

    // --- Tab 1: 指標陣列 vs 二維陣列 & 索引排序 ---
    const paBox = container.querySelector('[data-sb-body="ptrarr"]');
    const words = ['Rat', 'Tiger', 'Ox', 'Horse'];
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
        return `<tr><td class="row-head">arr[${i}]</td>${cells.join('')}</tr>`;
      }).join('');

      const ptrRows = ptrOrder.map((origIdx, i) => `
        <tr>
          <td class="row-head">ptr[${i}]</td>
          <td class="mono" style="color:#1d4ed8;font-weight:800;">→ 指向 arr[${origIdx}]</td>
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
                char arr[4][6]（固定 24 bytes，紅格共浪費 ${wasted} bytes；原陣列永遠不動！）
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

    // --- Tab 2: 二維陣列指標表示法互動檢視器 ---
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
  // 關卡題庫（Ch8 下全重點）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'code-blank',
      title: '動態配置整數陣列（malloc 與 free 基本語法）',
      prompt: '使用 malloc 動態配置 n 個 int 元素的空間，檢查是否配置失敗，使用完畢後釋放記憶體。',
      code:
`#include <stdlib.h>
int *p = (__BLANK_0__)malloc(__BLANK_1__ * n);
if (p == __BLANK_2__) {
    printf("Memory allocation failed!\\n");
    return 1;
}
// ... 使用 p[0] ~ p[n-1] ...
__BLANK_3__(p);`,
      tokens: ['int *', 'sizeof(int)', 'NULL', 'free', 'malloc', 'sizeof(int *)'],
      blanks: [
        { accept: ['int*'], width: 10 },
        { accept: ['sizeof(int)', 'sizeof(*p)'], width: 14 },
        { accept: ['NULL', '0'], width: 10 },
        { accept: ['free'], width: 10 }
      ],
      hint: 'malloc 回傳 void*，轉型為 int*，大小為 sizeof(int) * n，最後務必 free(p)。',
      solutionHtml: '(1) <code>int *</code>，(2) <code>sizeof(int)</code>，(3) <code>NULL</code>，(4) <code>free</code>。',
      explain: '動態配置需引入 <stdlib.h>，配置後檢查是否為 NULL，結束前必須 free 避免 Memory Leak。'
    }),
    2: () => ({
      type: 'code-blank',
      title: '動態配置字串陣列與 getchar() 清緩衝陷阱',
      prompt: '輸入字串最大長度 n，動態配置能容納 n 個字元的字串空間（別忘記 \\0！），並吃掉 scanf 殘留換行後再讀入字串。',
      mockTitle: '動態字串配置與換行清除',
      mockPrompt: '補完能存放 n 字元字串的動態配置、清除緩衝區換行符與釋放記憶體敘述。',
      code:
`int n;
scanf("%d", &n);
char *s = (char *)malloc(sizeof(char) * (__BLANK_0__));
__BLANK_1__;   // 吃掉 scanf 殘留的換行字元 '\\n'
gets(s);
// ... 處理字串 s ...
__BLANK_2__(s);`,
      tokens: ['n + 1', 'n', 'getchar()', 'free', 'fflush(stdin)'],
      blanks: [
        { accept: ['n+1', '1+n'], width: 10 },
        { accept: ['getchar()', 'scanf("\\n")'], width: 14 },
        { accept: ['free'], width: 10 }
      ],
      hint: '存放 n 個字元的 C 字串需要 n+1 bytes（最後 1 byte 存 \\0）；scanf 後接 gets 必須先用 getchar() 吃掉 \\n！',
      solutionHtml: '(1) <code>n + 1</code>，(2) <code>getchar()</code>，(3) <code>free</code>。',
      explain: '若忘了 n+1 會造成緩衝區溢位；若忘了 getchar()，gets(s) 會直接讀到空字串！'
    }),
    3: () => ({
      type: 'choice',
      title: '函式回傳指標之懸置指標 (Dangling Pointer) 陷阱',
      prompt: '下列哪一段函式回傳指標的寫法是「錯誤且危險」的？',
      code:
`// (A) 回傳參數中較大者的位址
int *maxA(int *a, int *b) { return (*a > *b) ? a : b; }

// (B) 在函式內宣告區域變數並回傳其位址
int *maxB(int a, int b) { int m = (a > b) ? a : b; return &m; }

// (C) 以 malloc 動態配置後回傳
int *makeArr(int n) { return (int *)malloc(sizeof(int) * n); }`,
      options: [
        '(B) 錯誤：區域變數 m 在函式結束後即被釋放，回傳 &m 會變成懸置指標！',
        '(A) 錯誤：函式不能回傳參數指標',
        '(C) 錯誤：malloc 配置的空間在函式結束時會自動消失',
        '三者皆完全正確'
      ],
      answer: 0,
      hint: '區域變數存在 Stack（堆疊）中，函式 return 後該空間就失效了；malloc 在 Heap（堆積）則會持續存在直到 free！',
      solutionHtml: '答案：(A)。函式<strong>絕不可回傳區域變數的位址 <code>return &m;</code></strong>。',
      explain: '區域變數生命週期隨函式結束而終止，回傳其位址會形成 dangling pointer。'
    }),
    4: () => ({
      type: 'choice',
      title: '指標陣列唯讀字串常數修改陷阱（Ch8 必考）',
      prompt: '宣告 char *b[3] = {"cat", "dog", "bird"}; 下列敘述何者「合法」且不會導致執行期崩潰？',
      options: [
        'b[0] = "apple";（讓指標 b[0] 改指向另一個字串常數）',
        'b[2][1] = \'x\';（試圖直接修改字串常數的字元）',
        'strcpy(b[1], "pig");（試圖覆寫唯讀常數區記憶體）',
        'free(b[0]);（試圖釋放非 malloc 配置的字串常數）'
      ],
      answer: 0,
      hint: '字串常數 "cat" 存放在唯讀區（Read-Only），不能改裡面的字元，但可以讓指標變數 b[0] 指向別的位址！',
      solutionHtml: '答案：(A) <code>b[0] = "apple";</code> 合法；(B)(C) 試圖修改唯讀字串常數會崩潰；(D) 非 malloc 配置不可 free。',
      explain: 'char *b[3] 指向字串常數，不可修改內容但可更換指標指向；若要修改內容應使用 char b[3][10]。'
    }),
    5: () => ({
      type: 'code-blank',
      title: '指標陣列索引排序（不搬動原字串陣列）',
      prompt: '用指標陣列 ptr[0..n-1] 指向字串陣列 zodiac，依字典順序由小到大排序時「只交換指標」，請補完比較與交換程式碼。',
      mockTitle: '指標陣列索引排序實作',
      mockPrompt: '補完指標陣列依字典升冪排序時之比較條件與指標交換敘述。',
      code:
`for (int i = 0; i < n - 1; i++) {
    for (int j = i + 1; j < n; j++) {
        if (__BLANK_0__) {
            __BLANK_1__ temp = ptr[i];
            ptr[i] = __BLANK_2__;
            ptr[j] = temp;
        }
    }
}`,
      tokens: ['strcmp(ptr[i], ptr[j]) > 0', 'strcmp(ptr[i], ptr[j]) < 0', 'char *', 'char', 'ptr[j]'],
      blanks: [
        { accept: ['strcmp(ptr[i],ptr[j])>0', 'strcmp(ptr[j],ptr[i])<0'], width: 26 },
        { accept: ['char*'], width: 10 },
        { accept: ['ptr[j]'], width: 10 }
      ],
      hint: 'ptr[i] 的型別是 char *，交換時暫存變數 temp 也必須是 char *！',
      solutionHtml: '(1) <code>strcmp(ptr[i], ptr[j]) > 0</code>，(2) <code>char *</code>，(3) <code>ptr[j]</code>。',
      explain: '使用指標陣列排序無須搬動大量字串內容（不必呼叫三次 strcpy），只需交換指標位址即可！'
    }),
    6: () => ({
      type: 'output-input',
      title: '雙重指標 int **pp 解參考追蹤',
      prompt: '追蹤下列雙重指標程式，填寫最後輸出的 n 與 **pp 數值。',
      mockTitle: '雙重指標數值追蹤',
      mockPrompt: '寫出下方雙重指標程式 printf 輸出的兩個整數。',
      code:
`int n = 12;
int *p = &n;
int **pp = &p;
*p = *p + 8;
**pp = **pp * 2;
printf("%d %d\\n", n, **pp);`,
      fields: [{ label: '程式輸出（兩個整數以空白隔開）', accept: ['40 40'], mode: 'output' }],
      hint: '*p 就是 n（變 20），接著 **pp 也是 n（20 * 2 = 40）。',
      solutionHtml: '輸出為 <code>40 40</code>（n、*p、**pp 全部指向同一塊記憶體！）。',
      explain: 'pp = &p，所以 *pp == p == &n，**pp == *p == n。'
    }),
    7: () => ({
      type: 'match',
      title: '二維陣列 num[3][4] 指標表示法完整配對（必考）',
      prompt: '已知 int num[3][4]; 請將左側四個指標表示式與右側正確的等價意義配對！',
      mockTitle: '二維陣列指標表示法等價配對',
      mockPrompt: '已知 int num[3][4]; 為每個二維指標表示式選擇等價寫法。',
      choices: ['&num[i]（第 i 列指標）', 'num[i]（第 i 列首元素位址 &num[i][0]）', '&num[i][j]（第 i 列第 j 行元素位址）', 'num[i][j]（第 i 列第 j 行元素值）'],
      items: [
        { left: 'num + i', answer: '&num[i]（第 i 列指標）' },
        { left: '*(num + i)', answer: 'num[i]（第 i 列首元素位址 &num[i][0]）' },
        { left: '*(num + i) + j', answer: '&num[i][j]（第 i 列第 j 行元素位址）' },
        { left: '*(*(num + i) + j)', answer: 'num[i][j]（第 i 列第 j 行元素值）' }
      ],
      hint: '剝一層 * 進入第 i 列，再加 j 移到第 j 行，再剝第二層 * 才真正取出整數值！',
      solutionHtml: 'num+i → &num[i]；*(num+i) → num[i]；*(num+i)+j → &num[i][j]；*(*(num+i)+j) → num[i][j]。',
      explain: '這是 Ch8 二維陣列與指標最重要的四條等價公式，務必滾瓜爛熟！'
    }),
    8: () => ({
      type: 'code-blank',
      title: '透過雙重指標在函式內修改外部指標的指向',
      prompt: '若希望呼叫 change 函式後，讓 main 裡的指標 p 從指向 a 改成指向全域變數 b，參數必須宣告為雙重指標 int **q！',
      mockTitle: '雙重指標修改外部指標指向',
      mockPrompt: '補完 change 函式與 main 中的呼叫，使外部指標 p 改指向 b。',
      code:
`int b = 99;
void change(__BLANK_0__ q) {
    __BLANK_1__ = &b;
}
int main() {
    int a = 10, *p = &a;
    change(__BLANK_2__);
    printf("%d\\n", *p); // 輸出 99
}`,
      blanks: [
        { accept: ['int**'], width: 10 },
        { accept: ['*q'], width: 8 },
        { accept: ['&p'], width: 8 }
      ],
      hint: '要改 int 要傳 int*（傳 &x）；要改 int* 就要傳 int**（傳 &p），並在函式裡改 *q！',
      solutionHtml: '(1) <code>int **</code>，(2) <code>*q</code>，(3) <code>&p</code>。',
      explain: '若只傳 int *q，函式內改 q = &b 只是改了指標複本，外部的 p 完全不受影響！'
    }),
    9: () => ({
      type: 'code-blank',
      title: '雙重指標動態配置二維陣列（malloc 兩步驟）',
      prompt: '動態建立 rows × cols 的整數二維陣列 a，先配置 rows 個 int* 指標，再為每一列配置 cols 個 int。',
      mockTitle: '雙重指標動態配置二維陣列',
      mockPrompt: '補完使用 int **a 動態配置 rows × cols 二維陣列的 malloc 程式碼。',
      code:
`int **a = (int **)malloc(__BLANK_0__ * rows);
for (int i = 0; i < rows; i++) {
    a[i] = (__BLANK_1__)malloc(__BLANK_2__ * cols);
}`,
      blanks: [
        { accept: ['sizeof(int*)'], width: 16 },
        { accept: ['int*'], width: 10 },
        { accept: ['sizeof(int)'], width: 14 }
      ],
      hint: '第一層放的是指標（sizeof(int *)），第二層每一列放的才是整數（sizeof(int)）！',
      solutionHtml: '(1) <code>sizeof(int *)</code>，(2) <code>int *</code>，(3) <code>sizeof(int)</code>。',
      explain: '動態二維陣列是「指標陣列＋每列一維陣列」兩層結構。'
    }),
    10: () => ({
      type: 'code-blank',
      title: '動態二維陣列正確釋放順序（避免記憶體洩漏）',
      prompt: '釋放上述 rows × cols 動態二維陣列 a 時，必須先逐列釋放每一列，最後才釋放外層指標陣列！請補完釋放程式。',
      mockTitle: '動態二維陣列釋放順序實作',
      mockPrompt: '補完正確釋放 int **a 二維動態陣列的迴圈與敘述。',
      code:
`for (int i = 0; i < rows; i++) {
    free(__BLANK_0__);
}
free(__BLANK_1__);`,
      blanks: [
        { accept: ['a[i]', '*(a+i)'], width: 10 },
        { accept: ['a'], width: 10 }
      ],
      hint: '如果先 free(a)，就再也找不到 a[0]..a[rows-1] 的位址來釋放了！',
      solutionHtml: '(1) <code>a[i]</code>，(2) <code>a</code>。',
      explain: '釋放順序永遠與配置順序相反：由內而外，先 free(a[i])，再 free(a)。'
    }),
    11: () => ({
      type: 'choice',
      title: '靜態陣列與動態配置 free 陷阱',
      prompt: '下列關於動態記憶體管理的敘述何者「錯誤」？',
      options: [
        '使用完畢的靜態陣列 int arr[10]; 也可以呼叫 free(arr); 來提早回收記憶體',
        'malloc 配置的空間位於堆積 (Heap)，不會在函式結束時自動釋放',
        '若忘記呼叫 free() 會造成記憶體洩漏 (Memory Leak)',
        '動態配置成功時回傳起始位址，失敗時回傳 NULL'
      ],
      answer: 0,
      hint: 'free() 只能用在 malloc / calloc / realloc 配置出來的位址！',
      solutionHtml: '答案：(A) 錯誤。靜態陣列位於 Stack，對其呼叫 <code>free(arr)</code> 會引發嚴重執行期錯誤！',
      explain: '只有透過動態配置函式向系統要來的 Heap 空間才可（也必須）使用 free() 釋放。'
    }),
    12: () => ({
      type: 'output-input',
      title: '二維陣列指標運算取值追蹤',
      prompt: '已知 int num[2][3] = {{2, 4, 6}, {8, 10, 12}}; 計算下方兩個指標表示式的結果！',
      mockTitle: '二維陣列指標解參考追蹤',
      mockPrompt: '已知 int num[2][3] = {{2, 4, 6}, {8, 10, 12}}; 計算兩個表示式之數值。',
      code:
`int num[2][3] = {{2, 4, 6}, {8, 10, 12}};
printf("%d\\n", *(*(num + 1) + 2));
printf("%d\\n", *(num[0] + 1) + **(num + 1));`,
      fields: [
        { label: '第 1 行 *(*(num + 1) + 2)', accept: ['12'], mode: 'num' },
        { label: '第 2 行 *(num[0] + 1) + **(num + 1)', accept: ['12'], mode: 'num' }
      ],
      hint: '*(*(num+1)+2) 就是 num[1][2]；*(num[0]+1) 是 num[0][1]=4，**(num+1) 是 num[1][0]=8！',
      solutionHtml: '第 1 行 = num[1][2] = <code>12</code>；第 2 行 = num[0][1](4) + num[1][0](8) = <code>12</code>。',
      explain: '**(num + 1) 等同 *(*(num + 1) + 0) 即 num[1][0]。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pool = [STATIC_LEVELS[2], STATIC_LEVELS[5], STATIC_LEVELS[7], STATIC_LEVELS[8], STATIC_LEVELS[9], STATIC_LEVELS[10], STATIC_LEVELS[12]];
    return pool[(lv - 1) % pool.length]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'dyn_str') return STATIC_LEVELS[2]();
    if (id === 'ptr_sort') return STATIC_LEVELS[5]();
    if (id === '2d_match') return STATIC_LEVELS[7]();
    if (id === 'change_pp') return STATIC_LEVELS[8]();
    if (id === 'dyn_2d_alloc') return STATIC_LEVELS[9]();
    if (id === 'dyn_2d_free') return STATIC_LEVELS[10]();
    return STATIC_LEVELS[12]();
  }

  const TAGS = ['malloc', '動態字串', '懸置指標', '唯讀字串', '索引排序', '雙重追蹤', '2D配對', '改外指標', '動態2D', '釋放順序', 'free陷阱', '2D取值'];

  window.DynMemModule = E.createModule({
    id: 'dyn',
    containerId: 'subject-dyn',
    title: 'Ch8（下）動態記憶體配置、指標陣列與雙重指標',
    subtitle: '視覺化對照 char[4][6] 與 char *ptr[4]、互動解析 *(num+i)+j，並實戰 malloc/free 與 int**！',
    storageKey: 'cpp_prog_dyn_v1',
    worldNames: ['世界 1：動態配置與雙重指標（Ch8 下）', '世界 2：Heap 記憶體大師'],
    levelTag: lv => TAGS[(lv - 1) % TAGS.length],
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });
})();
