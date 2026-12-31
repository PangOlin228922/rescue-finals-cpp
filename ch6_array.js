// =========================================================================
// 模式 1：Ch6 數字陣列與二維矩陣（正課純紙筆實戰）
// 題型完全對齊教授出題格式：執行結果追蹤、找錯改錯、程式片段挖空填空、多選項複選、觀念題
// （已移除低出題率的無向圖相鄰矩陣與非紙筆型態填表）
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // =========================================================================
  // 自由互動沙盒：二分搜尋動畫 / 矩陣相乘 / 一維＆二維陣列記憶體與排序模擬
  // =========================================================================
  function buildSandbox(container) {
    container.innerHTML = `
      <div class="sub-tabs" style="padding-top:0;border-top:none;">
        <button type="button" class="sub-tab-btn active" data-sb="bsearch">🔍 二分搜尋步進動畫</button>
        <button type="button" class="sub-tab-btn" data-sb="matmul">🧮 矩陣相乘 A×B 視覺化</button>
        <button type="button" class="sub-tab-btn" data-sb="arrmem">📊 陣列初始化＆排序模擬</button>
      </div>
      <div data-sb-body="bsearch"></div>
      <div data-sb-body="matmul" class="hidden"></div>
      <div data-sb-body="arrmem" class="hidden"></div>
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

    // --- Tab 1: 二分搜尋步進器 ---
    const bsBox = container.querySelector('[data-sb-body="bsearch"]');
    let bsArr = [3, 8, 12, 19, 25, 31, 42, 56, 68, 77];
    let bsKey = 56;
    let bsLeft = 0, bsRight = bsArr.length - 1, bsSteps = [], bsDone = false;

    function resetBS() {
      bsLeft = 0;
      bsRight = bsArr.length - 1;
      bsSteps = [];
      bsDone = false;
      renderBS();
    }

    function stepBS() {
      if (bsDone) return;
      if (bsLeft > bsRight) {
        bsSteps.push({ left: bsLeft, right: bsRight, mid: -1, note: `left(${bsLeft}) > right(${bsRight})，搜尋結束：查無此數！` });
        bsDone = true;
        renderBS();
        return;
      }
      const mid = Math.floor((bsLeft + bsRight) / 2);
      const val = bsArr[mid];
      if (val === bsKey) {
        bsSteps.push({ left: bsLeft, right: bsRight, mid, hit: true, note: `mid = (${bsLeft}+${bsRight})/2 = ${mid} → a[${mid}] = ${val} == ${bsKey}，命中目標！` });
        bsDone = true;
      } else if (val < bsKey) {
        bsSteps.push({ left: bsLeft, right: bsRight, mid, note: `mid = (${bsLeft}+${bsRight})/2 = ${mid} → a[${mid}] = ${val} < ${bsKey}，往右找：left = mid + 1 = ${mid + 1}` });
        bsLeft = mid + 1;
      } else {
        bsSteps.push({ left: bsLeft, right: bsRight, mid, note: `mid = (${bsLeft}+${bsRight})/2 = ${mid} → a[${mid}] = ${val} > ${bsKey}，往左找：right = mid - 1 = ${mid - 1}` });
        bsRight = mid - 1;
      }
      renderBS();
    }

    function renderBS() {
      const last = bsSteps[bsSteps.length - 1];
      const maxCmp = Math.floor(Math.log2(bsArr.length)) + 1;
      const cellsHtml = bsArr.map((v, idx) => {
        let cls = 'arr-cell';
        const tags = [];
        if (last && last.hit && last.mid === idx) { cls += ' is-hit'; tags.push('HIT'); }
        else if (last && last.mid === idx) { cls += ' is-mid'; tags.push('mid'); }
        else if (idx < bsLeft || idx > bsRight) { cls += ' is-dim'; }
        if (!bsDone && idx === bsLeft) tags.push('L');
        if (!bsDone && idx === bsRight) tags.push('R');
        return `<div class="${cls}"><span class="arr-idx">a[${idx}]</span><span class="arr-val">${v}</span><span class="arr-tag">${tags.join('/')}</span></div>`;
      }).join('');

      const logHtml = bsSteps.length
        ? bsSteps.map((s, i) => `<div><strong>第 ${i + 1} 次比較：</strong>${E.escHtml(s.note)}</div>`).join('')
        : '<div style="color:var(--text-muted);">點擊「單步執行」觀察 left / mid / right 的收斂過程。</div>';

      bsBox.innerHTML = `
        <div class="sandbox-panel">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <h3>二分搜尋法（Binary Search）互動步進模擬</h3>
            <span class="pill-info">n = ${bsArr.length}，最多比較 ⌊log₂${bsArr.length}⌋ + 1 = ${maxCmp} 次</span>
          </div>
          <div class="controls-group">
            <label style="font-size:13px;font-weight:700;">搜尋目標 key：
              <input type="number" class="cell-input" data-bs-key value="${bsKey}" />
            </label>
            <button type="button" class="btn primary" data-bs-step ${bsDone ? 'disabled' : ''}>▶ 單步執行</button>
            <button type="button" class="btn" data-bs-reset>↺ 重設搜尋</button>
            <button type="button" class="btn" data-bs-rand>🎲 隨機新陣列</button>
          </div>
          <div class="array-row">${cellsHtml}</div>
          <div style="background:#ffffff;border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-size:13px;line-height:1.7;">${logHtml}</div>
        </div>
      `;

      bsBox.querySelector('[data-bs-key]').addEventListener('change', e => {
        bsKey = Number(e.target.value) || 0;
        resetBS();
      });
      bsBox.querySelector('[data-bs-step]').addEventListener('click', stepBS);
      bsBox.querySelector('[data-bs-reset]').addEventListener('click', resetBS);
      bsBox.querySelector('[data-bs-rand]').addEventListener('click', () => {
        const set = new Set();
        while (set.size < 10) set.add(randInt(1, 95));
        bsArr = Array.from(set).sort((a, b) => a - b);
        bsKey = bsArr[randInt(0, bsArr.length - 1)];
        resetBS();
      });
    }
    renderBS();

    // --- Tab 2: 矩陣相乘 A[2][3] * B[3][2] = C[2][2] ---
    const mmBox = container.querySelector('[data-sb-body="matmul"]');
    let matA = [[1, 2, 3], [4, 5, 6]];
    let matB = [[2, 1], [0, 3], [1, 2]];
    let selR = 0, selC = 0;

    function renderMM() {
      const matC = [0, 1].map(i => [0, 1].map(j => matA[i][0] * matB[0][j] + matA[i][1] * matB[1][j] + matA[i][2] * matB[2][j]));
      const terms = [0, 1, 2].map(k => `(${matA[selR][k]} × ${matB[k][selC]})`).join(' + ');
      const prods = [0, 1, 2].map(k => matA[selR][k] * matB[k][selC]).join(' + ');
      mmBox.innerHTML = `
        <div class="sandbox-panel">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <h3>矩陣相乘 A[2][3] × B[3][2] = C[2][2]（點擊 C 的任意格子查看內積）</h3>
            <button type="button" class="btn" data-mm-rand>🎲 隨機矩陣數值</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:14px;">
            <div>
              <div style="text-align:center;font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:4px;">矩陣 A (2×3)</div>
              <table class="grid-table"><tbody>
                ${matA.map((row, i) => `<tr>${row.map(v => `<td class="mono" style="${i === selR ? 'background:#dbeafe;font-weight:900;color:#1d4ed8;' : ''}">${v}</td>`).join('')}</tr>`).join('')}
              </tbody></table>
            </div>
            <div style="font-size:20px;font-weight:900;color:#64748b;">×</div>
            <div>
              <div style="text-align:center;font-size:12px;font-weight:800;color:#6d28d9;margin-bottom:4px;">矩陣 B (3×2)</div>
              <table class="grid-table"><tbody>
                ${matB.map(row => `<tr>${row.map((v, j) => `<td class="mono" style="${j === selC ? 'background:#f3e8ff;font-weight:900;color:#6d28d9;' : ''}">${v}</td>`).join('')}</tr>`).join('')}
              </tbody></table>
            </div>
            <div style="font-size:20px;font-weight:900;color:#64748b;">=</div>
            <div>
              <div style="text-align:center;font-size:12px;font-weight:800;color:#15803d;margin-bottom:4px;">矩陣 C (2×2)（點擊選取）</div>
              <table class="grid-table"><tbody>
                ${matC.map((row, i) => `<tr>${row.map((v, j) => `<td><button type="button" class="adj-toggle-btn ${i === selR && j === selC ? 'is-one' : ''}" data-mm-cell="${i},${j}">${v}</button></td>`).join('')}</tr>`).join('')}
              </tbody></table>
            </div>
          </div>
          <div style="background:#ffffff;border:1px solid #93c5fd;border-radius:8px;padding:10px 12px;font-size:13.5px;font-weight:700;color:#1e3a8a;">
            C[${selR}][${selC}] = Σ A[${selR}][k] * B[k][${selC}] = ${terms} = ${prods} = <span style="color:#15803d;font-size:16px;">${matC[selR][selC]}</span>
          </div>
        </div>
      `;
      mmBox.querySelectorAll('[data-mm-cell]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [r, c] = btn.dataset.mmCell.split(',').map(Number);
          selR = r; selC = c;
          renderMM();
        });
      });
      mmBox.querySelector('[data-mm-rand]').addEventListener('click', () => {
        matA = [0, 1].map(() => [0, 1, 2].map(() => randInt(-2, 5)));
        matB = [0, 1, 2].map(() => [0, 1].map(() => randInt(-2, 5)));
        renderMM();
      });
    }
    renderMM();

    // --- Tab 3: 陣列初始化對照與排序模擬器 ---
    const amBox = container.querySelector('[data-sb-body="arrmem"]');
    let initMode = 'partial';
    let sortArr = [38, 12, 55, 7, 29];
    let sortDir = 'asc';

    function renderAM() {
      const initCases = {
        partial: { decl: 'int a[6] = {1};', vals: ['1', '0', '0', '0', '0', '0'], note: '常見陷阱：int a[6] = {1}; 只會把 a[0] 設成 1，其餘 a[1]~a[5] 一律自動補 0，絕不是全為 1！' },
        zero: { decl: 'int a[6] = {0};', vals: ['0', '0', '0', '0', '0', '0'], note: '最常用清零寫法：指定第一個為 0，後方全部元素自動歸零。' },
        uninit: { decl: 'int a[6]; // 區域變數未初始化', vals: ['?', '?', '?', '?', '?', '?'], note: '區域陣列未初始化時內容皆為垃圾值（Garbage Value），直接讀取會出錯！' },
        twod: { decl: 'int m[2][3] = {1, 2, 3, 4};', vals: ['m[0][0]=1', 'm[0][1]=2', 'm[0][2]=3', 'm[1][0]=4', 'm[1][1]=0', 'm[1][2]=0'], note: '二維陣列採列優先（Row-Major）依序填入，未填滿的 m[1][1]、m[1][2] 自動補 0。' }
      };
      const ic = initCases[initMode];
      const sorted = sortArr.slice().sort((x, y) => sortDir === 'asc' ? x - y : y - x);

      amBox.innerHTML = `
        <div class="sandbox-grid">
          <div class="sandbox-panel">
            <h3>陣列宣告與初始化記憶體對照</h3>
            <div class="controls-group">
              <button type="button" class="btn ${initMode === 'partial' ? 'primary' : ''}" data-im="partial">{1} 陷阱</button>
              <button type="button" class="btn ${initMode === 'zero' ? 'primary' : ''}" data-im="zero">{0} 歸零</button>
              <button type="button" class="btn ${initMode === 'uninit' ? 'primary' : ''}" data-im="uninit">未初始化</button>
              <button type="button" class="btn ${initMode === 'twod' ? 'primary' : ''}" data-im="twod">二維部分初值</button>
            </div>
            <div class="code-shell" style="padding:9px 12px;"><pre>${E.escHtml(ic.decl)}</pre></div>
            <div class="array-row">
              ${ic.vals.map((v, i) => `<div class="arr-cell ${v === '?' ? 'is-dim' : ''}"><span class="arr-idx">[${i}]</span><span class="arr-val" style="font-size:${initMode === 'twod' ? '12.5px' : '18px'}">${E.escHtml(v)}</span></div>`).join('')}
            </div>
            <div style="font-size:12.5px;font-weight:700;color:#1e3a8a;">${E.escHtml(ic.note)}</div>
          </div>

          <div class="sandbox-panel">
            <h3>排序方向 if(a[i] &gt; a[j]) vs if(a[i] &lt; a[j])</h3>
            <div class="controls-group">
              <button type="button" class="btn ${sortDir === 'asc' ? 'primary' : ''}" data-sd="asc">由小到大 (a[i] &gt; a[j])</button>
              <button type="button" class="btn ${sortDir === 'desc' ? 'primary' : ''}" data-sd="desc">由大到小 (a[i] &lt; a[j])</button>
              <button type="button" class="btn" data-sd-rand>🎲 隨機陣列</button>
            </div>
            <div style="font-size:12.5px;font-weight:700;color:#475569;">原始陣列：[${sortArr.join(', ')}]</div>
            <div class="array-row">
              ${sorted.map((v, i) => `<div class="arr-cell is-hit"><span class="arr-idx">a[${i}]</span><span class="arr-val">${v}</span></div>`).join('')}
            </div>
            <div style="font-size:12.5px;font-weight:700;color:#15803d;">
              判定口訣：外層 i 在前、內層 j 在後（i &lt; j）；條件 <code>if (a[i] ${sortDir === 'asc' ? '>' : '<'} a[j])</code> 成立就交換 → 排成${sortDir === 'asc' ? '由小到大（遞增）' : '由大到小（遞減）'}！
            </div>
          </div>
        </div>
      `;
      amBox.querySelectorAll('[data-im]').forEach(btn => {
        btn.addEventListener('click', () => { initMode = btn.dataset.im; renderAM(); });
      });
      amBox.querySelectorAll('[data-sd]').forEach(btn => {
        btn.addEventListener('click', () => { sortDir = btn.dataset.sd; renderAM(); });
      });
      amBox.querySelector('[data-sd-rand]').addEventListener('click', () => {
        sortArr = [0, 1, 2, 3, 4].map(() => randInt(1, 99));
        renderAM();
      });
    }
    renderAM();
  }

  // =========================================================================
  // 動態題目產生器（皆符合教授紙筆考法）
  // =========================================================================

  // 講義 p.43 原題／動態變體：傳整個陣列 (by address) vs 傳單一元素 (by value)
  function makePassArrayTracePuzzle(useSlideExact) {
    const a = useSlideExact ? [1, 2, 3, 4, 5] : [randInt(1, 3), randInt(2, 4), randInt(3, 6), randInt(2, 5), randInt(4, 7)];
    const mult = useSlideExact ? 2 : randInt(2, 3);
    const idx = useSlideExact ? 3 : randInt(1, 3);
    const afterA = a.map(x => x * mult);
    const bPrint = afterA[idx] * 2;
    const finalEl = afterA[idx];

    return {
      type: 'output-input',
      title: useSlideExact ? '寫出執行結果：傳遞整個陣列 vs 單一元素（Ch6 講義 p.43 原題）' : '寫出執行結果：陣列傳址與單元素傳值追蹤',
      prompt: '請仔細追蹤下方 C 程式執行後的 3 行輸出結果（第 1 行數字間以空白隔開）。',
      mockTitle: '執行結果追蹤：陣列參數與單一元素傳遞',
      mockPrompt: '寫出程式執行後的 3 行輸出結果。',
      code:
`#include <stdio.h>
void A(int b[], int size) {
    for (int i = 0; i < size; i++)
        b[i] *= ${mult};
}
void B(int e) {
    printf("%d\\n", e *= 2);
}
int main() {
    int a[5] = {${a.join(', ')}};
    A(a, 5);
    for (int i = 0; i < 5; i++)
        printf("%d ", a[i]);
    printf("\\n");
    B(a[${idx}]);
    printf("%d\\n", a[${idx}]);
    return 0;
}`,
      fields: [
        { label: '第 1 行輸出（5 個整數，空白隔開）', accept: [afterA.join(' ')], mode: 'output', placeholder: '例如 2 4 6 8 10' },
        { label: '第 2 行輸出（函式 B 印出的數值）', accept: [String(bPrint)], mode: 'num', placeholder: '整數' },
        { label: `第 3 行輸出（main 印出的 a[${idx}]）`, accept: [String(finalEl)], mode: 'num', placeholder: '整數' }
      ],
      hint: `傳入整個陣列 A(a, 5) 是傳址，會直接把 a[] 每個元素乘以 ${mult}；傳入單一元素 B(a[${idx}]) 是傳值，函式內 e *= 2 不會改到 main 的 a[${idx}]！`,
      solutionHtml: `第 1 行：<code>${afterA.join(' ')}</code><br>第 2 行：<code>${bPrint}</code><br>第 3 行：<code>${finalEl}</code>`,
      explain: 'C 語言中陣列整包傳給函式是傳起始位址（會改原陣列），但傳入陣列中的單一元素 a[k] 屬於傳值（不影響原陣列）。'
    };
  }

  // 動態二維陣列巢狀迴圈輸出追蹤（計算最大列和與對角線和）
  function make2DLoopTracePuzzle() {
    const m = [
      [randInt(1, 5), randInt(1, 5), randInt(1, 5)],
      [randInt(2, 6), randInt(1, 5), randInt(1, 5)],
      [randInt(1, 5), randInt(2, 6), randInt(1, 5)]
    ];
    const rowSums = m.map(r => r[0] + r[1] + r[2]);
    const maxRow = Math.max(...rowSums);
    const diag = m[0][0] + m[1][1] + m[2][2];
    const antiDiag = m[0][2] + m[1][1] + m[2][0];

    return {
      type: 'output-input',
      title: '寫出執行結果：二維陣列列和與對角線追蹤',
      prompt: '追蹤下方二維陣列程式，寫出印出的三個整數結果。',
      mockTitle: '執行結果追蹤：二維陣列巢狀迴圈',
      mockPrompt: '寫出程式印出的三項結果。',
      code:
`int a[3][3] = {
    {${m[0].join(', ')}},
    {${m[1].join(', ')}},
    {${m[2].join(', ')}}
};
int maxRow = a[0][0] + a[0][1] + a[0][2], d1 = 0, d2 = 0;
for (int i = 0; i < 3; i++) {
    int s = 0;
    for (int j = 0; j < 3; j++) s += a[i][j];
    if (s > maxRow) maxRow = s;
    d1 += a[i][i];
    d2 += a[i][2 - i];
}
printf("%d %d %d\\n", maxRow, d1, d2);`,
      fields: [
        { label: 'maxRow（最大列和）', accept: [String(maxRow)], mode: 'num', placeholder: '整數' },
        { label: 'd1（左上到右下主對角線和）', accept: [String(diag)], mode: 'num', placeholder: '整數' },
        { label: 'd2（右上到左下副對角線和）', accept: [String(antiDiag)], mode: 'num', placeholder: '整數' }
      ],
      hint: `三列總和分別為 ${rowSums.join('、')}；主對角線為 a[0][0]+a[1][1]+a[2][2]，副對角線為 a[0][2]+a[1][1]+a[2][0]。`,
      solutionHtml: `<code>maxRow = ${maxRow}</code>，<code>d1 = ${diag}</code>，<code>d2 = ${antiDiag}</code>。`,
      explain: '主對角線索引特徵為 i == j（a[i][i]）；n×n 副對角線索引特徵為 i + j == n - 1（a[i][n-1-i]）。'
    };
  }

  // 動態排序＋陣列操作輸出追蹤
  function makeSortTracePuzzle() {
    const base = [randInt(5, 9), randInt(1, 4), randInt(10, 15), randInt(6, 9), randInt(2, 5)];
    const desc = Math.random() < 0.5;
    const arr = base.slice();
    for (let i = 0; i < 5; i++) {
      for (let j = i + 1; j < 5; j++) {
        if (desc ? arr[i] < arr[j] : arr[i] > arr[j]) {
          const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
        }
      }
    }
    const op = desc ? '<' : '>';
    return {
      type: 'output-input',
      title: '寫出執行結果：雙重迴圈排序追蹤',
      prompt: '觀察 if 條件中的比較方向，寫出迴圈結束後陣列 a[0] ~ a[4] 的輸出結果。',
      mockTitle: '執行結果追蹤：陣列雙迴圈排序',
      mockPrompt: '寫出程式執行後的輸出結果（5 個整數，以空白隔開）。',
      code:
`int a[5] = {${base.join(', ')}};
for (int i = 0; i < 5; i++) {
    for (int j = i + 1; j < 5; j++) {
        if (a[i] ${op} a[j]) {
            int t = a[i]; a[i] = a[j]; a[j] = t;
        }
    }
}
for (int i = 0; i < 5; i++) printf("%d ", a[i]);`,
      fields: [
        { label: '完整輸出結果（5 個整數，以空白隔開）', accept: [arr.join(' ')], mode: 'output', placeholder: '例如 12 9 7 4 2' }
      ],
      hint: `j 永遠大於 i：當 a[i] ${op} a[j] 就交換，表示會把較${desc ? '大' : '小'}的值往前放（${desc ? '由大到小' : '由小到大'}）。`,
      solutionHtml: `排序結果（${desc ? '由大到小' : '由小到大'}）：<code>${arr.join(' ')}</code>`,
      explain: `雙重迴圈 i < j 時，a[i] > a[j] 交換排為遞增；a[i] < a[j] 交換排為遞減。`
    };
  }

  // =========================================================================
  // 靜態精選關卡（Ch6 紙筆必考 15 關）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '一維陣列宣告、初始化與邊界觀念（6 選複選題）',
      prompt: '關於 C 語言一維陣列的宣告與記憶體存取，下列哪些敘述是「正確」的？（複選，全對才過關）',
      options: [
        '宣告 int a[5] = {2}; 時，a[0] 為 2，其餘 a[1]~a[4] 會自動初始化為 0',
        '宣告 int a[6] = {1}; 會把陣列 6 格全部設成 1',
        '宣告 int a[10]; 合法索引為 a[0]~a[9]，若寫 a[10] = 5 編譯器通常不會報錯，但執行時期會越界存取',
        '宣告 int a[5]; 設 sizeof(int)=4，則 sizeof(a) 的結果為 20 bytes',
        '已知 int a[5] = {1,2,3,4,5}, b[5]; 可以直接寫 b = a; 將整個陣列複製過去',
        '陣列元素在記憶體中佔用連續的位址空間，且陣列名稱 a 代表陣列起始位址'
      ],
      answers: [0, 2, 3, 5],
      hint: '注意兩大經典陷阱：(B) 部分初始化剩餘補 0 而非補 1；(E) 陣列名稱是常數指標，不能用 b = a 整包指派！',
      solutionHtml: '正確答案：<strong>A、C、D、F</strong>。<br>B 錯（剩餘元素補 0）；E 錯（陣列不能直接 = 複製，需用迴圈或 memcpy）。',
      explain: 'Ch6 紙筆常考複選：部分初始化補 0、C 不做邊界檢查、sizeof(陣列)=元素數×型別大小、陣列不可直接指派。'
    }),

    2: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：求陣列最大值初始化陷阱（Ch6 講義 p.10 原題）',
      prompt: '下方程式原本想找出陣列 a 中的最大值，但執行結果卻是錯的！請寫出目前會印出的錯誤結果、邏輯錯誤所在行號，並修正該行。',
      mockTitle: '找錯與改錯：求最大值邏輯錯誤',
      mockPrompt: '寫出程式目前實際印出的數值、錯誤行號，以及修正後該行的正確寫法。',
      code:
`int a[5] = {-12, -5, -8, -20, -3};
int i, Maximum = 0;
for (i = 0; i < 5; i++) {
    if (a[i] > Maximum)
        Maximum = a[i];
}
printf("%d\\n", Maximum);`,
      fields: [
        { label: '(1) 目前程式實際會印出什麼數值？', accept: ['0'], mode: 'num', placeholder: '整數' },
        { label: '(2) 造成此邏輯錯誤的行號是第幾行？', accept: ['2'], mode: 'num', placeholder: '行號數字' },
        { label: '(3) 請將第 2 行修正（讓任何正負數陣列都能求出真正最大值）', accept: ['int i, Maximum = a[0];', 'int i, Maximum = a[0]', 'Maximum = a[0];', 'Maximum = a[0]'], mode: 'code', placeholder: '例如 int i, Maximum = ...;' }
      ],
      hint: '所有陣列元素都是負數，沒有任何一格大於 0，所以 Maximum 永遠停在 0！初值應該設為陣列的第一個元素 a[0]。',
      solutionHtml: '(1) <code>0</code>；(2) 第 <code>2</code> 行；(3) 改為 <code>int i, Maximum = a[0];</code>（修正後正確最大值為 -3）。',
      explain: '求陣列最大值或最小值時，絕不可隨便把初值設成 0，應設為 a[0] 才能正確處理全負數或全大於 0 的陣列！'
    }),

    3: () => makePassArrayTracePuzzle(true),

    4: () => ({
      type: 'code-blank',
      title: '程式填空：陣列平均與反轉函式（Ch6 講義 p.41–42 原題）',
      prompt: '補完 average（注意浮點數除法！）與 reverse（將陣列原地頭尾互換反轉）的關鍵敘述。',
      code:
`double average(int a[], int n) {
    int sum = 0;
    for (int i = 0; i < n; i++) sum += a[i];
    return __BLANK_0__ / n;
}
void reverse(int a[], int n) {
    for (int i = 0; i < __BLANK_1__; i++) {
        int temp = a[i];
        a[i] = __BLANK_2__;
        __BLANK_3__ = temp;
    }
}`,
      tokens: ['(double)sum', 'n / 2', 'a[n - 1 - i]', 'a[n - i]', '(int)sum', 'n - 1'],
      blanks: [
        { accept: ['(double)sum', '(float)sum', 'sum*1.0', '1.0*sum'], width: 14 },
        { accept: ['n/2'], width: 10 },
        { accept: ['a[n-1-i]'], width: 14 },
        { accept: ['a[n-1-i]'], width: 14 }
      ],
      hint: 'sum 與 n 都是 int，必須先轉型 (double)sum 才不會整數除法截斷；反轉只跑前半段 i < n/2，與對稱位置 a[n - 1 - i] 交換！',
      solutionHtml: '(1) <code>(double)sum</code>，(2) <code>n / 2</code>，(3) <code>a[n - 1 - i]</code>，(4) <code>a[n - 1 - i]</code>。',
      explain: '反轉陣列若寫 i < n 會換兩次變回原樣！只須做到 i < n / 2，將 a[i] 與 a[n - 1 - i] 互換。'
    }),

    5: () => ({
      type: 'code-blank',
      title: '程式填空：陣列奇偶統計與函式呼叫（補救教學 p.3 原題）',
      prompt: '補完函式 fun（統計陣列奇數與偶數個數）與主程式呼叫該函式的寫法。',
      code:
`void fun(int a[], int n) {
    int i, odd = 0, even = 0;
    for (i = 0; i < n; i++) {
        if (__BLANK_0__) even++;
        else odd++;
    }
    printf("%d個奇數，%d個偶數\\n", odd, even);
}
int main() {
    int a[20], i = 0;
    while (scanf("%d", &a[i]) != EOF)
        i++;
    __BLANK_1__;
    return 0;
}`,
      tokens: ['a[i] % 2 == 0', 'fun(a, i)', 'fun(a[], i)', 'fun(&a, i)', 'a[i] / 2 == 0'],
      blanks: [
        { accept: ['a[i]%2==0', '!(a[i]%2)'], width: 15 },
        { accept: ['fun(a,i)'], width: 14 }
      ],
      hint: '偶數判斷為 a[i] % 2 == 0；呼叫傳陣列的函式時直接寫陣列名稱 a（不加 [] 也不加 &），個數為 i。',
      solutionHtml: '(1) <code>a[i] % 2 == 0</code>，(2) <code>fun(a, i)</code>。',
      explain: '呼叫端傳遞陣列只需寫陣列名稱 fun(a, i)，不可寫成 fun(a[], i)！'
    }),

    6: () => ({
      type: 'code-blank',
      title: '程式填空：循序搜尋與呼叫（Ch6 講義 p.49–50 原題）',
      prompt: '補完循序搜尋函式 search（找到回傳索引、找不到回傳 -1）與主程式呼叫敘述。',
      code:
`int search(int a[], int n, int key) {
    for (int i = 0; i < n; i++) {
        if (__BLANK_0__)
            return __BLANK_1__;
    }
    return __BLANK_2__;
}
int main() {
    int a[10], key;
    // 假設已讀入 10 筆資料與 key
    int ans = __BLANK_3__;
    return 0;
}`,
      tokens: ['a[i] == key', 'i', '-1', 'search(a, 10, key)', 'a[i]', 'search(a[10], 10, key)'],
      blanks: [
        { accept: ['a[i]==key', 'key==a[i]'], width: 14 },
        { accept: ['i'], width: 8 },
        { accept: ['-1'], width: 8 },
        { accept: ['search(a,10,key)'], width: 20 }
      ],
      hint: '比對 a[i] == key，命中立刻回傳位置 i，整個迴圈跑完都沒找到才在迴圈外 return -1。',
      solutionHtml: '(1) <code>a[i] == key</code>，(2) <code>i</code>，(3) <code>-1</code>，(4) <code>search(a, 10, key)</code>。',
      explain: '千萬不可在迴圈內寫 else return -1，否則只比完第 0 格就會提早結束！'
    }),

    7: () => ({
      type: 'code-blank',
      title: '程式填空：二分搜尋法核心邏輯（Ch6 講義 p.54 原題）',
      prompt: '已知陣列 a 已由小到大排序，補完二分搜尋法函式 bs 的四個關鍵空白。',
      mockTitle: '程式填空：二分搜尋法 (Binary Search)',
      mockPrompt: '陣列 a 已由小到大排序，請填入二分搜尋法函式缺少的條件與邊界更新敘述。',
      code:
`int bs(double a[], int n, double key) {
    int left = 0, right = n - 1, mid;
    while (__BLANK_0__) {
        mid = __BLANK_1__;
        if (a[mid] == key) return mid;
        else if (a[mid] < key) __BLANK_2__;
        else __BLANK_3__;
    }
    return -1;
}`,
      tokens: ['left <= right', '(left + right) / 2', 'left = mid + 1', 'right = mid - 1', 'left < right', 'left = mid'],
      blanks: [
        { accept: ['left<=right', 'right>=left'], width: 15 },
        { accept: ['(left+right)/2', 'left+(right-left)/2'], width: 18 },
        { accept: ['left=mid+1'], width: 15 },
        { accept: ['right=mid-1'], width: 15 }
      ],
      hint: '當區間只剩 1 格 (left == right) 仍須檢查，故條件為 left <= right；a[mid] < key 時目標在右半區。',
      solutionHtml: '(1) <code>left <= right</code>，(2) <code>(left + right) / 2</code>，(3) <code>left = mid + 1</code>，(4) <code>right = mid - 1</code>。',
      explain: '二分搜尋每次排除一半區間：a[mid] < key 捨棄左半部（left = mid + 1），否則捨棄右半部（right = mid - 1）。'
    }),

    8: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '二分搜尋與循序搜尋觀念總檢（7 選複選題）',
      prompt: '關於線性（循序）搜尋與二分搜尋法（Binary Search），下列哪些敘述「正確」？（複選）',
      mockTitle: '複選題：線性搜尋與二分搜尋觀念',
      mockPrompt: '請勾選所有正確的敘述（多選或漏選皆不給分）。',
      options: [
        '使用二分搜尋法之前，陣列資料必須已經排序完成',
        '若陣列尚未排序，可以直接使用線性（循序）搜尋',
        '對 n 筆已排序資料做二分搜尋，最壞情況的最多比較次數為 ⌊log₂ n⌋ + 1',
        '對 1023 筆已排序資料做二分搜尋，最多需要比較 10 次',
        '對 1023 筆資料做線性搜尋，最壞情況需要比較 1023 次',
        '若二分搜尋把迴圈條件誤寫成 while (left < right)，可能漏檢最後一個元素而誤判找不到',
        '二分搜尋法每次比較只能刪去 1 個元素，因此速度與線性搜尋相同'
      ],
      answers: [0, 1, 2, 3, 4, 5],
      hint: '仔細檢查每一個敘述：只有最後一項（每次刪去一半而非 1 個）明顯錯誤！1023 = 2^10 - 1，⌊log₂ 1023⌋ + 1 = 9 + 1 = 10 次！',
      solutionHtml: '正確答案：<strong>A、B、C、D、E、F</strong>（僅 G 錯誤，二分搜尋每次排除「一半」元素）。',
      explain: '教授在 Ch6 p.53–56 特別強調：1023 筆最多 10 次、1048576 (2²⁰) 筆最多 20 次、10 億筆最多 30 次！'
    }),

    9: () => ({
      type: 'code-blank',
      title: '程式填空：傳遞二維陣列的單列〈產品銷售表〉（Ch6 講義 p.66–67 原題）',
      prompt: 'a[3][5] 存 3 位銷售員各 5 項產品的銷量，price[5] 存單價。請補完 total 函式、max_sale 參數宣告與呼叫 total 的寫法。',
      mockTitle: '程式填空：二維陣列與單列傳遞',
      mockPrompt: '補完計算每位銷售員總金額與最高銷售額函式的 3 處空白。',
      code:
`int total(int row[], int price[]) {
    int sum = 0;
    for (int i = 0; i < 5; i++)
        sum += __BLANK_0__;
    return sum;
}
void max_sale(int __BLANK_1__, int sum[]) {
    int max_id = 0;
    for (int i = 1; i < 3; i++)
        if (sum[i] > sum[max_id]) max_id = i;
    printf("銷售員%d最高:%d\\n", max_id + 1, sum[max_id]);
}
int main() {
    int a[3][5] = {{33,32,56,45,33},{73,38,68,45,52},{43,55,32,67,61}};
    int price[5] = {12, 16, 10, 14, 15}, sum[3];
    for (int i = 0; i < 3; i++)
        sum[i] = total(__BLANK_2__);
    max_sale(a, sum);
    return 0;
}`,
      tokens: ['row[i] * price[i]', 'a[][5]', 'a[i], price', 'a[3][]', 'a, price', 'a[i][5], price'],
      blanks: [
        { accept: ['row[i]*price[i]', 'price[i]*row[i]'], width: 18 },
        { accept: ['a[][5]', 'a[3][5]'], width: 12 },
        { accept: ['a[i],price'], width: 14 }
      ],
      hint: '二維陣列 a[3][5] 的第 i 列就是一個一維陣列 a[i]！傳整個二維陣列給函式時必須標明第二維 [5]。',
      solutionHtml: '(1) <code>row[i] * price[i]</code>，(2) <code>a[][5]</code>，(3) <code>a[i], price</code>。',
      explain: 'Ch6 經典考法：把二維陣列的一整列 a[i] 傳給接收一維陣列的 int row[] 函式！'
    }),

    10: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「合法且正確」的敘述',
      title: '二維陣列宣告、初始化與函式參數（6 選複選題）',
      prompt: '關於 C 語言二維陣列，下列哪些寫法或敘述是「合法且正確」的？（複選）',
      mockTitle: '複選題：二維陣列語法與記憶體規則',
      mockPrompt: '請勾選所有合法且正確的二維陣列寫法或敘述。',
      options: [
        '函式原型寫成 void func(int a[][4]); 是合法的',
        '函式原型寫成 void func(int a[3][]); 是合法的',
        '函式原型寫成 void func(int a[][]); 是合法的',
        '宣告 int m[][3] = {{1, 2}, {3, 4, 5}}; 合法，編譯器會自動推論列數為 2，且 m[0][2] 為 0',
        '宣告 int m[2][3] = {1, 2, 3, 4}; 則 m[1][0] 的值為 4，m[1][2] 的值為 0',
        '編譯器需要知道第二維（行數）大小，才能計算出跳過一列要跨過幾個元素'
      ],
      answers: [0, 3, 4, 5],
      hint: '二維陣列「只能省略第一維（列數）」，絕對不可省略第二維（行數）！',
      solutionHtml: '正確答案：<strong>A、D、E、F</strong>。<br>B 與 C 皆省略了第二維（行數），編譯器無法算出列偏移量，會直接編譯錯誤。',
      explain: '傳遞或初始化二維陣列時，第一維可留空，第二維（每列幾個元素）必須明確寫出。'
    }),

    11: () => make2DLoopTracePuzzle(),

    12: () => ({
      type: 'code-blank',
      title: '程式填空：最大列和與主對角線總和（Ch6 講義 p.80 原題）',
      prompt: '補完 4×4 二維陣列函式 Max_Rowsum（計算每列之和並回傳最大值）與 Diagonal_sum（計算左上右下對角線總和）。',
      mockTitle: '程式填空：Max_Rowsum 與 Diagonal_sum',
      mockPrompt: '補完 4×4 矩陣之最大列和與主對角線和函式。',
      code:
`int Max_Rowsum(int __BLANK_0__) {
    int i, j, s, max = -2147483648;
    for (i = 0; i < 4; i++) {
        s = 0;
        for (j = 0; j < 4; j++)
            s = s + __BLANK_1__;
        if (s > max) max = s;
    }
    return max;
}
int Diagonal_sum(int a[][4]) {
    int s = 0, i;
    for (i = 0; i < 4; i++)
        s = s + __BLANK_2__;
    return s;
}`,
      tokens: ['a[][4]', 'a[i][j]', 'a[i][i]', 'a[4][]', 'a[j][i]', 'a[i][3 - i]'],
      blanks: [
        { accept: ['a[][4]', 'a[4][4]'], width: 12 },
        { accept: ['a[i][j]'], width: 12 },
        { accept: ['a[i][i]'], width: 12 }
      ],
      hint: '列和累加第 i 列的每個元素 a[i][j]；左上到右下主對角線則是列與行索引相同 a[i][i]。',
      solutionHtml: '(1) <code>a[][4]</code>，(2) <code>a[i][j]</code>，(3) <code>a[i][i]</code>。',
      explain: 'Max_Rowsum 外迴圈控制列 i、內迴圈累加 a[i][j]；左上右下對角線只需單層迴圈累加 a[i][i]。'
    }),

    13: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：二維陣列參數與迴圈越界錯誤',
      prompt: '下方程式試圖計算 3×4 陣列所有元素總和，但存在 2 處嚴重錯誤（1 處編譯錯誤、1 處陣列越界）。請指出行號並寫出正確修正。',
      mockTitle: '找錯與改錯：二維陣列函式與索引越界',
      mockPrompt: '找出編譯錯誤與越界錯誤所在行號並寫出修正敘述。',
      code:
`int sumMatrix(int a[3][]) {
    int total = 0;
    for (int i = 0; i < 3; i++) {
        for (int j = 0; j <= 4; j++) {
            total += a[i][j];
        }
    }
    return total;
}`,
      fields: [
        { label: '(1) 造成「編譯錯誤」的行號是第幾行？', accept: ['1'], mode: 'num', placeholder: '行號' },
        { label: '(2) 將該行函式標頭修正為合法寫法（每列 4 個元素）', accept: ['int sumMatrix(int a[][4]) {', 'int sumMatrix(int a[][4])', 'int sumMatrix(int a[3][4]) {', 'int sumMatrix(int a[3][4])'], mode: 'code', placeholder: '例如 int sumMatrix(int a[][4])' },
        { label: '(3) 造成「陣列越界」的行號是第幾行？', accept: ['4'], mode: 'num', placeholder: '行號' },
        { label: '(4) 修正第 4 行迴圈條件（僅寫條件式，如 j < ...）', accept: ['j < 4', 'j <= 3'], mode: 'code', placeholder: '例如 j < 4' }
      ],
      hint: '二維陣列參數不可省第二維（應寫 a[][4] 或 a[3][4]）；每列 4 個元素的合法索引為 0, 1, 2, 3（j < 4）。',
      solutionHtml: '(1) 第 <code>1</code> 行；(2) <code>int sumMatrix(int a[][4])</code>；(3) 第 <code>4</code> 行；(4) <code>j < 4</code>。',
      explain: '紙筆改錯最常埋的兩個陣列雷：二維參數漏寫行數、迴圈寫成 <= N 導致越界存取 a[i][N]。'
    }),

    14: () => ({
      type: 'code-blank',
      title: '程式填空：p×q 與 q×r 矩陣相乘函式（Ch6 講義 p.87 原題）',
      prompt: '補完一般維度矩陣相乘 mult(A, B, C)，其中 A 為 p×q、B 為 q×r、結果 C 為 p×r。',
      mockTitle: '程式填空：一般維度矩陣相乘 mult()',
      mockPrompt: '已知 A 為 p×q、B 為 q×r、C 為 p×r，補完三重迴圈邊界與累加公式。',
      code:
`#define p 2
#define q 3
#define r 4
void mult(int A[][q], int B[][r], int C[][r]) {
    int i, j, k;
    for (i = 0; i < __BLANK_0__; i++) {
        for (j = 0; j < __BLANK_1__; j++) {
            C[i][j] = 0;
            for (k = 0; k < __BLANK_2__; k++) {
                C[i][j] += __BLANK_3__;
            }
        }
    }
}`,
      tokens: ['p', 'r', 'q', 'A[i][k] * B[k][j]', 'A[k][i] * B[j][k]', 'A[i][j] * B[j][k]'],
      blanks: [
        { accept: ['p'], width: 8 },
        { accept: ['r'], width: 8 },
        { accept: ['q'], width: 8 },
        { accept: ['A[i][k]*B[k][j]', 'B[k][j]*A[i][k]'], width: 20 }
      ],
      hint: '結果矩陣 C 為 p×r，故外層 i < p、中層 j < r；內積共用維度為 q，故 k < q，累乘 A[i][k] * B[k][j]。',
      solutionHtml: '(1) <code>p</code>，(2) <code>r</code>，(3) <code>q</code>，(4) <code>A[i][k] * B[k][j]</code>。',
      explain: '記憶口訣：C[i][j] 的維度決定外兩層 (p, r)，中間相消的 k 決定最內層 (q) 且寫成 A[i][k] * B[k][j]。'
    }),

    15: () => makeSortTracePuzzle()
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pick = lv % 5;
    if (pick === 0) return makePassArrayTracePuzzle(false);
    if (pick === 1) return make2DLoopTracePuzzle();
    if (pick === 2) return makeSortTracePuzzle();
    if (pick === 3) return STATIC_LEVELS[14]();
    return STATIC_LEVELS[10]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'pass_addr') return makePassArrayTracePuzzle(false);
    if (id === 'max_neg_debug') return STATIC_LEVELS[2]();
    if (id === 'bsearch_code') return STATIC_LEVELS[7]();
    if (id === 'bsearch_multi') return STATIC_LEVELS[8]();
    if (id === 'sales_2d_code') return STATIC_LEVELS[9]();
    if (id === 'twod_multi') return STATIC_LEVELS[10]();
    if (id === 'diag_row') return STATIC_LEVELS[12]();
    if (id === 'matmul_code') return STATIC_LEVELS[14]();
    if (id === 'sort_trace') return makeSortTracePuzzle();
    return make2DLoopTracePuzzle();
  }

  function levelTag(lv) {
    const tags = {
      1: '6選複選', 2: '找錯改錯', 3: '輸出追蹤', 4: '程式填空', 5: '程式填空',
      6: '程式填空', 7: '二分填空', 8: '7選複選', 9: '二維填空', 10: '6選複選',
      11: '輸出追蹤', 12: '矩陣填空', 13: '找錯改錯', 14: '矩陣相乘', 15: '排序追蹤'
    };
    return tags[lv] || '紙筆綜合';
  }

  const mod = E.createModule({
    id: 'arr',
    containerId: 'subject-arr',
    title: 'Ch6 數字陣列與二維矩陣（正課純紙筆）',
    subtitle: '對齊教授真實紙筆考法：執行結果追蹤、找錯改錯、程式片段挖空填空、多選項複選與核心觀念',
    storageKey: 'cpp_prog_arr_v1',
    worldNames: [
      '世界 1：Ch6 數字陣列與二維矩陣紙筆精選（15 關）',
      '世界 2：Ch6 無限變體實戰演練'
    ],
    levelTag,
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });

  window.ArrayModule = mod;
})();
