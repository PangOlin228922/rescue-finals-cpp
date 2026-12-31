// =========================================================================
// 模式 6：程式設計實習期末考（上機 8 題實戰＋精簡紙筆）
// 100% 對齊官方題庫《程式設計實習期末考部分題庫_20261221.pdf》8 題原題與範例測資
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // =========================================================================
  // 自由互動沙盒：Tab 1 遞迴呼叫堆疊動畫 ＋ Tab 2 官方實習題庫 8 題 AC 測資檢驗器
  // =========================================================================
  const LAB_JUDGE_PROBLEMS = [
    {
      id: 1,
      name: '題 1：二分搜尋法搜尋字串（6 個含空白字串，len ≤ 39）',
      desc: '建立二維字元陣列讀入 6 個字串（可含空白，長 ≤ 39），字典序由小到大排序後，二分搜尋關鍵字串；找到輸出位置索引，否則輸出「不存在陣列中」。',
      sampleIn: 'Good Morning\nApple Pie\nC Language\nData Structure\nBinary Search\nHello World\nC Language\nPython\n',
      sampleOut: '2\n不存在陣列中\n'
    },
    {
      id: 2,
      name: '題 2：動態記憶體配置字串求阿拉伯數字和（PDF 原題）',
      desc: '輸入字串長度與任意字串（含空白），主程式必須使用 malloc 動態配置，副函式須用指標運算累加字串內所有單一阿拉伯數字（2+3+6+6+2+7+5 = 31）。',
      sampleIn: '14\n23*T6 &62% r75\n',
      sampleOut: '31\n'
    },
    {
      id: 3,
      name: '題 3：字數計算及單字搜尋（PDF 原題，含 some! 標點）',
      desc: '先輸入搜尋單字，再輸入本文直到 <Ctrl+Z>；依序輸出不含空白之字元總數 (70)、單字總數 (17)、目標單字出現次數 (4，注意 some! 須去除尾端標點比對)。',
      sampleIn: 'some\nI want to change some coins. Please give me some dimes and some nickels. Give me some!\n',
      sampleOut: '70\n17\n4\n'
    },
    {
      id: 4,
      name: '題 4：指標陣列與 struct product 雙解法找最貴／最便宜',
      desc: '給定 5 項產品（名稱最長 30 字元）與單價，分別以 (1) 指標陣列＋整數陣列 (2) struct product 陣列，印出最貴與最便宜之產品名稱與單價。',
      sampleIn: 'Banana 220\nApple 150\nOrange 350\nStrawberry 400\nWatermelon 280\n',
      sampleOut: 'Strawberry 400\nApple 150\nStrawberry 400\nApple 150\n'
    },
    {
      id: 5,
      name: '題 5：以日期結構判斷先後順序 dd/mm/yyyy（PDF 原題）',
      desc: '多重測資輸入兩筆日期 A 與 B（格式 dd/mm/yyyy），判斷 A 在 B 之前輸出 Before、之後輸出 After、相同輸出 Same。',
      sampleIn: '04/05/1999 20/02/1995\n04/05/1999 20/02/2003\n20/02/2003 20/02/2003\n',
      sampleOut: 'After\nBefore\nSame\n'
    },
    {
      id: 6,
      name: '題 6：x 的 y 次方—遞迴與非遞迴（PDF 原題）',
      desc: '輸入測資組數與正整數 x y，分別以遞迴函式與非遞迴函式計算並印出 x^y。',
      sampleIn: '2\n6 3\n10 5\n',
      sampleOut: '第 1 組\n以遞迴函式處理： 216\n以非遞迴函式處理：216\n第 2 組\n以遞迴函式處理： 100000\n以非遞迴函式處理：100000\n'
    },
    {
      id: 7,
      name: '題 7：最大公因數 GCD(P, Q)—遞迴與非遞迴（PDF 原題）',
      desc: '輸入測資組數與正整數 P Q，分別以遞迴函式與非遞迴函式計算最大公因數。',
      sampleIn: '2\n12 18\n22 33\n',
      sampleOut: '第 1 組\n以遞迴函式處理： 6\n以非遞迴函式處理：6\n第 2 組\n以遞迴函式處理： 11\n以非遞迴函式處理：11\n'
    },
    {
      id: 8,
      name: '題 8：CPE 10460 11 的倍數（最多 1000 位大數，PDF 原題）',
      desc: '每行讀入一個正整數（最多 1000 位）直到單獨讀到 0 結束，輸出是否為 11 的倍數。',
      sampleIn: '112233\n112234\n11111111111111111111111111111111111111111\n0\n',
      sampleOut: '112233 is a multiple of 11.\n112234 is not a multiple of 11.\n11111111111111111111111111111111111111111 is not a multiple of 11.\n'
    }
  ];

  function buildSandbox(container) {
    let activeTab = 'judge';
    let fnType = 'pow';
    let argA = 6, argB = 3;
    let trace = [];
    let step = 0;
    let judgeIdx = 1; // 預設顯示最易搞錯的題 2
    let userOutText = '';
    let judgeVerdict = null;

    function buildTrace() {
      trace = [];
      if (fnType === 'pow') {
        const x = Math.max(-9, Math.min(12, argA));
        const y = Math.max(0, Math.min(6, argB));
        const frames = [];
        for (let k = y; k >= 0; k--) {
          frames.push({ label: `power(${x}, ${k})`, status: k === 0 ? 'base' : 'call', ret: null });
          trace.push({
            frames: frames.map(f => Object.assign({}, f)),
            note: k === 0
              ? `抵達終止條件 (Base Case)：y == 0，回傳 1！`
              : `遞迴呼叫：power(${x}, ${k}) 等待 power(${x}, ${k - 1}) 回傳，壓入堆疊 (Push)。`
          });
        }
        let acc = 1;
        for (let i = frames.length - 1; i >= 0; i--) {
          const curY = y - i;
          if (curY === 0) acc = 1;
          else acc = x * acc;
          const snap = frames.slice(0, i + 1).map((f, idx) => ({
            label: f.label,
            status: idx === i ? 'pop' : 'call',
            ret: idx === i ? acc : null
          }));
          trace.push({
            frames: snap,
            note: curY === 0
              ? `power(${x}, 0) 彈出回傳 1`
              : `power(${x}, ${curY}) 計算 ${x} × ${acc / x} = ${acc} 並回傳 (Pop)`
          });
        }
      } else {
        let p = Math.max(1, Math.min(999, Math.abs(argA) || 12));
        let q = Math.max(1, Math.min(999, Math.abs(argB) || 18));
        const frames = [];
        while (true) {
          const rem = p % q;
          frames.push({ label: `gcd(${p}, ${q})`, status: rem === 0 ? 'base' : 'call', ret: null });
          trace.push({
            frames: frames.map(f => Object.assign({}, f)),
            note: rem === 0
              ? `抵達終止條件：${p} % ${q} == 0，最大公因數即為 ${q}！`
              : `${p} % ${q} = ${rem} ≠ 0，遞迴呼叫 gcd(${q}, ${rem})。`
          });
          if (rem === 0) break;
          p = q; q = rem;
          if (frames.length > 10) break;
        }
        const ans = q;
        for (let i = frames.length - 1; i >= 0; i--) {
          const snap = frames.slice(0, i + 1).map((f, idx) => ({
            label: f.label,
            status: idx === i ? 'pop' : 'call',
            ret: idx === i ? ans : null
          }));
          trace.push({
            frames: snap,
            note: `${frames[i].label} 逐層回傳最終結果 ${ans} (Pop)`
          });
        }
      }
      step = 0;
    }

    function render() {
      const tabsHtml = `
        <div class="sub-tabs" style="padding-top:0;border-top:none;">
          <button type="button" class="sub-tab-btn ${activeTab === 'judge' ? 'active' : ''}" data-lab-tab="judge">🧪 官方實習 8 題 AC 測資檢驗器</button>
          <button type="button" class="sub-tab-btn ${activeTab === 'stack' ? 'active' : ''}" data-lab-tab="stack">📚 遞迴 Call Stack 動畫</button>
        </div>
      `;

      let bodyHtml = '';
      if (activeTab === 'stack') {
        const cur = trace[step] || { frames: [], note: '' };
        const codeSnippet = fnType === 'pow'
          ? `long long power(int x, int y) {\n    if (y == 0) return 1;\n    return x * power(x, y - 1);\n}`
          : `int gcd(int p, int q) {\n    if (p % q == 0) return q;\n    return gcd(q, p % q);\n}`;

        const framesHtml = cur.frames.map(f => {
          const cls = f.status === 'base' ? 'stack-frame is-base' : (f.status === 'pop' ? 'stack-frame is-popping' : 'stack-frame');
          const right = f.ret !== null ? `return ${f.ret}` : (f.status === 'base' ? 'Base Case!' : '等待子呼叫...');
          return `<div class="${cls}"><span>${E.escHtml(f.label)}</span><span>${E.escHtml(right)}</span></div>`;
        }).join('');

        bodyHtml = `
          <div class="sandbox-panel">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
              <h3>遞迴呼叫堆疊（Call Stack）動畫模擬器（步驟 ${step + 1} / ${trace.length}）</h3>
              <div class="controls-group">
                <button type="button" class="btn ${fnType === 'pow' ? 'primary' : ''}" data-fn="pow">x^y 遞迴次方</button>
                <button type="button" class="btn ${fnType === 'gcd' ? 'primary' : ''}" data-fn="gcd">GCD(P, Q) 輾轉相除</button>
              </div>
            </div>
            <div class="controls-group">
              <label style="font-size:13px;font-weight:700;">${fnType === 'pow' ? '底數 x：' : '整數 P：'}
                <input type="number" class="cell-input" data-arg="a" value="${argA}" />
              </label>
              <label style="font-size:13px;font-weight:700;">${fnType === 'pow' ? '指數 y (0~6)：' : '整數 Q：'}
                <input type="number" class="cell-input" data-arg="b" value="${argB}" />
              </label>
              <button type="button" class="btn" data-st="prev" ${step === 0 ? 'disabled' : ''}>‹ 上一步</button>
              <button type="button" class="btn primary" data-st="next" ${step >= trace.length - 1 ? 'disabled' : ''}>下一步 ›</button>
              <button type="button" class="btn" data-st="reset">↺ 重播</button>
            </div>
            <div class="sandbox-grid" style="align-items:start;">
              <div class="code-shell"><pre>${E.escHtml(codeSnippet)}</pre></div>
              <div>
                <div style="font-size:12px;font-weight:800;color:#475569;margin-bottom:5px;">Call Stack（由下往上堆疊 Push，完成後由上往下 Pop）</div>
                <div class="stack-frames">${framesHtml}</div>
              </div>
            </div>
            <div style="padding:10px 13px;border-radius:8px;background:#ffffff;border:1px solid #bfdbfe;font-size:13.5px;font-weight:700;color:#1e3a8a;">
              ${E.escHtml(cur.note)}
            </div>
          </div>
        `;
      } else {
        const prob = LAB_JUDGE_PROBLEMS[judgeIdx];
        const verdictHtml = judgeVerdict
          ? (judgeVerdict.ok
            ? `<div class="feedback-banner visible success">✓ AC！對應位置共 ${judgeVerdict.expectedCount} 項輸出完全正確（多餘換行、空白、Tab 與不可見字元已自動忽略）。</div>`
            : `<div class="feedback-banner visible error">✕ WA：第 ${judgeVerdict.mismatchIdx + 1} 個輸出位置不符（預期：${E.escHtml(judgeVerdict.expectedToken)}｜實際：${E.escHtml(judgeVerdict.actualToken)}；共預期 ${judgeVerdict.expectedCount} 項、實際 ${judgeVerdict.actualCount} 項）。</div>`)
          : '';

        bodyHtml = `
          <div class="sandbox-panel">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
              <h3>官方《程式設計實習期末考部分題庫》8 題寬鬆 AC 測資檢驗器</h3>
              <select class="match-select" data-judge-sel>
                ${LAB_JUDGE_PROBLEMS.map((p, i) => `<option value="${i}" ${i === judgeIdx ? 'selected' : ''}>${E.escHtml(p.name)}</option>`).join('')}
              </select>
            </div>
            <div style="font-size:13px;color:var(--text-muted);font-weight:600;">${E.escHtml(prob.desc)}</div>
            <div class="sandbox-grid">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">
                  <strong style="font-size:12.5px;color:#1e3a8a;">標準輸入測資 (stdin)</strong>
                  <button type="button" class="btn" data-judge-copy>📋 複製測資</button>
                </div>
                <div class="code-shell" style="padding:10px 12px;"><pre>${E.escHtml(prob.sampleIn.trimEnd())}</pre></div>
              </div>
              <div>
                <div style="font-size:12.5px;font-weight:800;color:#15803d;margin-bottom:5px;">標準預期輸出（僅比對對應位置內容）</div>
                <div class="code-shell" style="padding:10px 12px;"><pre>${E.escHtml(prob.sampleOut.trimEnd())}</pre></div>
              </div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              <label style="font-size:13px;font-weight:800;color:#0f172a;">貼上您的程式實際印出結果（在 Dev-C++ / Visual Studio 跑完直接貼上比對）：</label>
              <textarea rows="4" class="output-input" data-judge-out placeholder="將終端機印出的結果貼到此處..." style="resize:vertical;line-height:1.5;">${E.escHtml(userOutText)}</textarea>
            </div>
            <div class="controls-group">
              <button type="button" class="btn primary" data-judge-run>✓ 寬鬆比對測資 (判定 AC)</button>
              <button type="button" class="btn danger" data-judge-clear>清空</button>
            </div>
            ${verdictHtml}
          </div>
        `;
      }

      container.innerHTML = tabsHtml + bodyHtml;

      container.querySelectorAll('[data-lab-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeTab = btn.dataset.labTab;
          render();
        });
      });

      if (activeTab === 'stack') {
        container.querySelectorAll('[data-fn]').forEach(btn => {
          btn.addEventListener('click', () => {
            fnType = btn.dataset.fn;
            if (fnType === 'pow') { argA = 6; argB = 3; } else { argA = 12; argB = 18; }
            buildTrace();
            render();
          });
        });
        container.querySelectorAll('[data-arg]').forEach(inp => {
          inp.addEventListener('change', e => {
            const v = Number(e.target.value);
            if (inp.dataset.arg === 'a') argA = Number.isFinite(v) ? v : 2;
            else argB = Number.isFinite(v) ? v : 3;
            buildTrace();
            render();
          });
        });
        container.querySelector('[data-st="prev"]').addEventListener('click', () => { if (step > 0) { step--; render(); } });
        container.querySelector('[data-st="next"]').addEventListener('click', () => { if (step < trace.length - 1) { step++; render(); } });
        container.querySelector('[data-st="reset"]').addEventListener('click', () => { step = 0; render(); });
      } else {
        container.querySelector('[data-judge-sel]').addEventListener('change', e => {
          judgeIdx = Number(e.target.value) || 0;
          userOutText = '';
          judgeVerdict = null;
          render();
        });
        container.querySelector('[data-judge-copy]').addEventListener('click', () => {
          const prob = LAB_JUDGE_PROBLEMS[judgeIdx];
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(prob.sampleIn).catch(() => {});
          }
        });
        const outEl = container.querySelector('[data-judge-out]');
        outEl.addEventListener('input', e => { userOutText = e.target.value; });
        container.querySelector('[data-judge-run]').addEventListener('click', () => {
          const prob = LAB_JUDGE_PROBLEMS[judgeIdx];
          judgeVerdict = E.compareOutputLoose(userOutText, prob.sampleOut);
          render();
        });
        container.querySelector('[data-judge-clear]').addEventListener('click', () => {
          userOutText = '';
          judgeVerdict = null;
          render();
        });
      }
    }

    buildTrace();
    render();
  }

  // =========================================================================
  // 動態題目產生器（實習精簡紙筆：遞迴執行結果追蹤）
  // =========================================================================
  function makePowerTracePuzzle(useExact) {
    const x = useExact ? 6 : randInt(2, 5);
    const y = useExact ? 3 : randInt(3, 4);
    let ans = 1;
    for (let i = 0; i < y; i++) ans *= x;
    const calls = y + 1; // power(x,y) down to power(x,0)
    return {
      type: 'output-input',
      title: '實習紙筆・寫出執行結果：遞迴 power(x, y) 與呼叫總次數',
      prompt: `追蹤下方遞迴函式 power(${x}, ${y}) 的執行結果，以及總共進入 power() 函式的次數（包含一開始那一次與 y==0 終止那一次）。`,
      mockTitle: '實習紙筆：遞迴次方追蹤與呼叫次數',
      mockPrompt: `寫出程式印出的結果與 power() 被呼叫的總次數。`,
      code:
`int count = 0;
long long power(int x, int y) {
    count++;
    if (y == 0) return 1;
    return x * power(x, y - 1);
}
int main() {
    long long ans = power(${x}, ${y});
    printf("%lld %d\\n", ans, count);
    return 0;
}`,
      fields: [
        { label: `ans（${x}^${y} 的結果）`, accept: [String(ans)], mode: 'num', placeholder: '整數' },
        { label: 'count（power 函式被呼叫的總次數）', accept: [String(calls)], mode: 'num', placeholder: '整數' }
      ],
      hint: `呼叫鏈為 y = ${y} → ${y - 1} → ... → 0，共 ${y} + 1 = ${calls} 次呼叫！`,
      solutionHtml: `<code>ans = ${ans}</code>，<code>count = ${calls}</code>。`,
      explain: '實習紙筆高頻考點：power(x, y) 從 y 遞減到 0，總呼叫次數為 y + 1 次！'
    };
  }

  function makeGcdTracePuzzle(useExact) {
    const pairs = useExact ? [[12, 18]] : [[48, 18], [54, 24], [36, 15], [42, 30]];
    const [p0, q0] = pairs[Math.floor(Math.random() * pairs.length)];
    let p = p0, q = q0, calls = 0;
    const seq = [];
    while (true) {
      calls++;
      seq.push(`(${p},${q})`);
      if (p % q === 0) break;
      const r = p % q;
      p = q; q = r;
    }
    const ans = q;
    return {
      type: 'output-input',
      title: '實習紙筆・寫出執行結果：遞迴 GCD(P, Q) 輾轉相除追蹤',
      prompt: `追蹤 gcd(${p0}, ${q0}) 的輾轉相除遞迴過程，寫出最大公因數結果與 gcd 函式被呼叫的總次數。`,
      mockTitle: '實習紙筆：遞迴 GCD 追蹤與呼叫次數',
      mockPrompt: `寫出 gcd(${p0}, ${q0}) 回傳值與總呼叫次數。`,
      code:
`int calls = 0;
int gcd(int p, int q) {
    calls++;
    if (p % q == 0) return q;
    return gcd(q, p % q);
}
int main() {
    int g = gcd(${p0}, ${q0});
    printf("%d %d\\n", g, calls);
    return 0;
}`,
      fields: [
        { label: `g（gcd(${p0}, ${q0}) 的回傳值）`, accept: [String(ans)], mode: 'num', placeholder: '整數' },
        { label: 'calls（gcd 函式被呼叫的總次數）', accept: [String(calls)], mode: 'num', placeholder: '整數' }
      ],
      hint: `逐步呼叫軌跡：${seq.join(' → ')}，共 ${calls} 次呼叫！注意即使 p < q，第一步 p % q = p 會自動幫兩數交換！`,
      solutionHtml: `軌跡：<code>${seq.join(' → ')}</code><br><code>g = ${ans}</code>，<code>calls = ${calls}</code>。`,
      explain: '實習題庫範例 gcd(12, 18)：12 % 18 = 12 → gcd(18, 12) → gcd(12, 6) 餘 0 回傳 6，共 3 次呼叫！'
    };
  }

  // =========================================================================
  // 靜態精選關卡（前 8 關＝實習期末考 8 題核心骨架；後 7 關＝實習精簡紙筆）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'code-blank',
      title: '上機題 1：二分搜尋法搜尋含空白字串（6 個字串，len ≤ 39）',
      prompt: '補完二維字串陣列宣告（每字串最長 39 字元需留 \\0）、讀入含空白字串去換行，以及二分搜尋條件。',
      mockTitle: '實習題 1：含空白字串排序與二分搜尋',
      mockPrompt: '補完 6 個含空白字串（len ≤ 39）之宣告與二分搜尋 4 處核心敘述。',
      code:
`char s[6][__BLANK_0__]; // 最多 39 字元 + '\\0'
// 排序後執行二分搜尋（已由小到大排序）：
int bs(char a[][40], int n, char key[]) {
    int left = 0, right = n - 1;
    while (left <= right) {
        int mid = (left + right) / 2;
        if (__BLANK_1__) return mid;
        else if (__BLANK_2__) right = mid - 1;
        else __BLANK_3__;
    }
    return -1;
}`,
      tokens: ['40', 'strcmp(a[mid], key) == 0', 'strcmp(a[mid], key) > 0', 'left = mid + 1', '39', 'right = mid + 1'],
      blanks: [
        { accept: ['40'], width: 8 },
        { accept: ['strcmp(a[mid],key)==0', 'strcmp(key,a[mid])==0'], width: 24 },
        { accept: ['strcmp(a[mid],key)>0', 'strcmp(key,a[mid])<0'], width: 24 },
        { accept: ['left=mid+1'], width: 14 }
      ],
      hint: '字串最長 39 字元必須宣告長度 40（含 \\0）；讀入含空白字串需用 gets 或 fgets（不可用 scanf("%s")）！',
      solutionHtml: '(1) <code>40</code>，(2) <code>strcmp(a[mid], key) == 0</code>，(3) <code>strcmp(a[mid], key) > 0</code>，(4) <code>left = mid + 1</code>。',
      explain: '實習題 1 注意兩大雷點：含空白一定要用 fgets/gets 且記得去掉 \\n；搜尋不到時依題目輸出 "不存在陣列中"。'
    }),

    2: () => ({
      type: 'code-blank',
      title: '上機題 2：動態配置字串並以指標算術求單一阿拉伯數字和（PDF 原題）',
      prompt: '依實習題庫要求：主程式須用 malloc 動態配置（如輸入 14 與 "23*T6 &62% r75" 輸出 31），副函式必須使用指標運算累加每個阿拉伯數字。',
      mockTitle: '實習題 2：動態字串配置與指標求阿拉伯數字和',
      mockPrompt: '補完動態記憶體配置、清換行與指標累加單一阿拉伯數字的四處空白。',
      code:
`int digitSum(char *p) {
    int sum = 0;
    while (*p != '\\0') {
        if (*p >= '0' && *p <= '9')
            sum += __BLANK_0__;
        __BLANK_1__;
    }
    return sum;
}
int main() {
    int n;
    scanf("%d", &n);
    char *s = (char *)malloc(sizeof(char) * (__BLANK_2__));
    __BLANK_3__;
    fgets(s, n + 1, stdin);
    printf("%d\\n", digitSum(s));
    free(s);
    return 0;
}`,
      tokens: ["*p - '0'", 'p++', 'n + 1', 'getchar()', 'n', '*p++'],
      blanks: [
        { accept: ["*p-'0'", '*p-48'], width: 12 },
        { accept: ['p++', '++p', 'p=p+1', 'p+=1'], width: 10 },
        { accept: ['n+1'], width: 10 },
        { accept: ['getchar()', 'getchar();'], width: 13 }
      ],
      hint: 'PDF 題 2 Sample Input "23*T6 &62% r75" → 2+3+6+6+2+7+5 = 31（是單一數字相加，不是連續多位數！），且函式內必須用指標 *p 與 p++！',
      solutionHtml: '(1) <code>*p - \'0\'</code>，(2) <code>p++</code>，(3) <code>n + 1</code>，(4) <code>getchar()</code>。',
      explain: '題目明文規定「主程式必須動態記憶體配置否則不予計分，函式必須使用指標運算」，考前務必熟練這四行！'
    }),

    3: () => ({
      type: 'code-blank',
      title: '上機題 3：字數計算及單字搜尋（含標點如 some! 處理，PDF 原題）',
      prompt: '讀入搜尋單字 target 與本文直到 EOF (<Ctrl+Z>)：累計不含空白字元數 charCnt（含標點）、單字數 wordCnt，並在比對前清除單字尾端標點使 "some!" 也能命中 "some"。',
      mockTitle: '實習題 3：字數計算及單字搜尋（含標點處理）',
      mockPrompt: '補完計算不含空白字元數、去尾端標點與比對目標單字的四處空白。',
      code:
`char target[51], word[51];
int charCnt = 0, wordCnt = 0, hitCnt = 0;
scanf("%s", target);
while (scanf("%s", word) != __BLANK_0__) {
    int len = __BLANK_1__;
    charCnt += len;
    wordCnt++;
    while (len > 0 && !isalpha((unsigned char)word[len - 1]))
        word[--len] = __BLANK_2__;
    if (__BLANK_3__) hitCnt++;
}
printf("%d\\n%d\\n%d\\n", charCnt, wordCnt, hitCnt);`,
      tokens: ['EOF', 'strlen(word)', "'\\0'", 'strcmp(word, target) == 0', 'NULL', 'word == target'],
      blanks: [
        { accept: ['EOF'], width: 8 },
        { accept: ['strlen(word)'], width: 15 },
        { accept: ["'\\0'", '0'], width: 9 },
        { accept: ['strcmp(word,target)==0', 'strcmp(target,word)==0'], width: 25 }
      ],
      hint: '先加上完整 word 長度（含標點，才能跟 PDF 範例 70 一致！），接著把尾端非英文字母（如 !、.、,）換成 \'\\0\' 再用 strcmp 比對 target！',
      solutionHtml: '(1) <code>EOF</code>，(2) <code>strlen(word)</code>，(3) <code>\'\\0\'</code>，(4) <code>strcmp(word, target) == 0</code>。',
      explain: 'PDF 題 3 範例含 "Give me some!" 且輸出搜尋次數為 4：先累加 strlen 再去尾端標點，三個數字剛好完全符合 70 / 17 / 4！'
    }),

    4: () => ({
      type: 'code-blank',
      title: '上機題 4：指標陣列與 struct product 雙解法找最貴與最便宜（PDF 原題）',
      prompt: '依實習題庫要求定義 struct product（名稱最長 30 字元）與同步比較最貴/最便宜索引。',
      mockTitle: '實習題 4：struct product 定義與最貴／最便宜搜尋',
      mockPrompt: '補完 struct product 名稱陣列大小與找最貴/最便宜商品的四處空白。',
      code:
`struct product {
    char name[__BLANK_0__]; // 最長 30 個字元
    int price;
};
// 走訪 items[5] 找最貴 maxI 與最便宜 minI：
int maxI = 0, minI = 0;
for (int i = 1; i < 5; i++) {
    if (__BLANK_1__) maxI = i;
    if (__BLANK_2__) minI = i;
}
printf("最貴: %s %d\\n", __BLANK_3__, items[maxI].price);`,
      tokens: ['31', 'items[i].price > items[maxI].price', 'items[i].price < items[minI].price', 'items[maxI].name', '30'],
      blanks: [
        { accept: ['31'], width: 8 },
        { accept: ['items[i].price>items[maxI].price', 'items[maxI].price<items[i].price'], width: 28 },
        { accept: ['items[i].price<items[minI].price', 'items[minI].price>items[i].price'], width: 28 },
        { accept: ['items[maxI].name'], width: 18 }
      ],
      hint: '最長 30 字元要開 31 格（留 1 格給 \\0）；上機時別忘了「(1) 指標陣列＋int 陣列」和「(2) struct product 陣列」兩種寫法都要在同一支程式印出！',
      solutionHtml: '(1) <code>31</code>，(2) <code>items[i].price > items[maxI].price</code>，(3) <code>items[i].price < items[minI].price</code>，(4) <code>items[maxI].name</code>。',
      explain: '實習題 4 明確要求兩種方法都要寫在同一份程式內，分別印出最貴與最便宜！'
    }),

    5: () => ({
      type: 'code-blank',
      title: '上機題 5：日期結構 dd/mm/yyyy 多重測資比較（PDF 原題）',
      prompt: '使用 scanf 格式字串直接讀入 dd/mm/yyyy 兩筆日期（多重測資直到 EOF），再依年→月→日判斷先後。',
      mockTitle: '實習題 5：日期結構 dd/mm/yyyy 讀入與比較',
      mockPrompt: '補完多重測資日期格式化讀入與先年、次月、後日之比對邏輯。',
      code:
`typedef struct { int d, m, y; } Date;
Date A, B;
while (scanf("__BLANK_0__", &A.d, &A.m, &A.y, &B.d, &B.m, &B.y) == 6) {
    if (A.y != B.y) printf("%s\\n", __BLANK_1__ ? "Before" : "After");
    else if (A.m != B.m) printf("%s\\n", __BLANK_2__ ? "Before" : "After");
    else if (A.d != B.d) printf("%s\\n", __BLANK_3__ ? "Before" : "After");
    else printf("Same\\n");
}`,
      tokens: ['%d/%d/%d %d/%d/%d', 'A.y < B.y', 'A.m < B.m', 'A.d < B.d', '%d-%d-%d %d-%d-%d'],
      blanks: [
        { accept: ['%d/%d/%d %d/%d/%d', '%d/%d/%d%d/%d/%d'], width: 22 },
        { accept: ['A.y<B.y', 'B.y>A.y'], width: 12 },
        { accept: ['A.m<B.m', 'B.m>A.m'], width: 12 },
        { accept: ['A.d<B.d', 'B.d>A.d'], width: 12 }
      ],
      hint: '輸入格式為 04/05/1999 20/02/1995，故格式字串含斜線 "%d/%d/%d %d/%d/%d"；若 A 較早則為 Before！',
      solutionHtml: '(1) <code>%d/%d/%d %d/%d/%d</code>，(2) <code>A.y < B.y</code>，(3) <code>A.m < B.m</code>，(4) <code>A.d < B.d</code>。',
      explain: 'scanf 回傳成功讀取的項目數，寫 == 6（或 != EOF）可乾淨處理多重測資直到檔案結尾。'
    }),

    6: () => ({
      type: 'code-blank',
      title: '上機題 6：x 的 y 次方—遞迴與非遞迴雙函式（PDF 原題）',
      prompt: '補完計算正整數 x^y 的遞迴版本 power_rec 與非遞迴迴圈版本 power_iter。',
      mockTitle: '實習題 6：x^y 遞迴與非遞迴實作',
      mockPrompt: '補完 power_rec（遞迴）與 power_iter（非遞迴）的四處核心敘述。',
      code:
`long long power_rec(int x, int y) {
    if (__BLANK_0__) return 1;
    return __BLANK_1__;
}
long long power_iter(int x, int y) {
    long long res = __BLANK_2__;
    for (int i = 0; i < y; i++)
        __BLANK_3__;
    return res;
}`,
      tokens: ['y == 0', 'x * power_rec(x, y - 1)', '1', 'res *= x', 'x == 0', 'res += x'],
      blanks: [
        { accept: ['y==0', '0==y'], width: 10 },
        { accept: ['x*power_rec(x,y-1)', 'power_rec(x,y-1)*x'], width: 24 },
        { accept: ['1'], width: 8 },
        { accept: ['res*=x', 'res=res*x'], width: 14 }
      ],
      hint: '任何非零數的 0 次方皆為 1；遞迴呼叫將指數減 1；迴圈累乘初值必為 1！',
      solutionHtml: '(1) <code>y == 0</code>，(2) <code>x * power_rec(x, y - 1)</code>，(3) <code>1</code>，(4) <code>res *= x</code>。',
      explain: '建議回傳型別用 long long，避免較大測資（如 10^10）超過 32 位元 int 上限溢位！'
    }),

    7: () => ({
      type: 'code-blank',
      title: '上機題 7：最大公因數 GCD(P, Q)—遞迴與非遞迴（PDF 原題）',
      prompt: '補完歐幾里得輾轉相除法的遞迴版 gcd_rec 與迴圈版 gcd_iter。',
      mockTitle: '實習題 7：GCD(P, Q) 遞迴與非遞迴實作',
      mockPrompt: '補完 gcd_rec 與 gcd_iter 的四處關鍵程式碼。',
      code:
`int gcd_rec(int p, int q) {
    if (__BLANK_0__) return q;
    return __BLANK_1__;
}
int gcd_iter(int p, int q) {
    while (__BLANK_2__) {
        int r = p % q;
        p = q;
        __BLANK_3__;
    }
    return p;
}`,
      tokens: ['p % q == 0', 'gcd_rec(q, p % q)', 'q != 0', 'q = r', 'p == 0', 'gcd_rec(p, q % p)'],
      blanks: [
        { accept: ['p%q==0', '0==p%q'], width: 13 },
        { accept: ['gcd_rec(q,p%q)'], width: 20 },
        { accept: ['q!=0', 'q>0', 'q'], width: 10 },
        { accept: ['q=r'], width: 10 }
      ],
      hint: '遞迴核心：p % q == 0 時回傳 q，否則遞迴 gcd_rec(q, p % q)；迴圈版當 q != 0 時不斷令 (p, q) ← (q, p % q)！',
      solutionHtml: '(1) <code>p % q == 0</code>，(2) <code>gcd_rec(q, p % q)</code>，(3) <code>q != 0</code>，(4) <code>q = r</code>。',
      explain: '迴圈版結束時 q 變成 0，最後一個非零除數留在 p 中，故 return p！'
    }),

    8: () => ({
      type: 'code-blank',
      title: '上機題 8：CPE 10460 11 的倍數（最多 1000 位，PDF 原題）',
      prompt: '補完大數 11 倍數判斷的宣告大小、讀到 "0" 結束條件、字元轉數值與奇偶位差判斷。',
      code:
`char a[__BLANK_0__]; // 最多 1000 位數 + '\\0'
while (scanf("%s", a) == 1 && __BLANK_1__) {
    int odd = 0, even = 0;
    for (int i = 0; a[i] != '\\0'; i++) {
        int d = __BLANK_2__;
        if (i % 2 == 0) even += d;
        else odd += d;
    }
    if (__BLANK_3__) printf("%s is a multiple of 11.\\n", a);
    else printf("%s is not a multiple of 11.\\n", a);
}`,
      tokens: ['1001', 'strcmp(a, "0") != 0', "a[i] - '0'", '(odd - even) % 11 == 0', '1000', 'a != "0"'],
      blanks: [
        { accept: ['1001'], width: 8 },
        { accept: ['strcmp(a,"0")!=0', 'strcmp("0",a)!=0'], width: 22 },
        { accept: ["a[i]-'0'", 'a[i]-48'], width: 12 },
        { accept: ['(odd-even)%11==0', '(even-odd)%11==0', 'abs(odd-even)%11==0'], width: 24 }
      ],
      hint: '1000 位數需宣告 char a[1001]；注意輸出句尾有英文句號 "." 與大小寫完全一致！',
      solutionHtml: '(1) <code>1001</code>，(2) <code>strcmp(a, "0") != 0</code>，(3) <code>a[i] - \'0\'</code>，(4) <code>(odd - even) % 11 == 0</code>。',
      explain: '實習題 8 輸出格式必須精確包含句尾點號："%s is a multiple of 11." / "%s is not a multiple of 11."。'
    }),

    9: () => makePowerTracePuzzle(true),

    10: () => makeGcdTracePuzzle(true),

    11: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '實習紙筆・找錯改錯：動態字串配置少 1 byte 與漏清換行（題 2 常見錯）',
      prompt: '下方為實習題 2 的錯誤程式碼：輸入長度 n 後直接讀字串卻只印出 0 且可能記憶體越界！請找出 2 處錯誤並修正。',
      mockTitle: '實習紙筆找錯：malloc(n) 與 scanf 後漏 getchar()',
      mockPrompt: '找出導致越界與讀到空行的問題並寫出正確修正。',
      code:
`int n;
scanf("%d", &n);
char *s = (char *)malloc(sizeof(char) * n);
gets(s);
printf("%d\\n", digitSum(s));
free(s);`,
      fields: [
        { label: '(1) 造成儲存 n 字元字串時可能越界（漏留 \\0）的行號', accept: ['3'], mode: 'num', placeholder: '行號' },
        { label: '(2) 第 3 行 malloc 內的大小應改為 sizeof(char) * (?)，請填括號內表示式', accept: ['n + 1', '(n + 1)'], mode: 'code', placeholder: '例如 n + 1' },
        { label: '(3) 在第 4 行 gets(s) 之前必須補上哪一個函式呼叫以吃掉殘留的 \\n？', accept: ['getchar();', 'getchar()'], mode: 'code', placeholder: '例如 getchar();' }
      ],
      hint: 'scanf("%d", &n) 會把換行字元 \\n 留在輸入緩衝區，導致緊接著的 gets(s) 立刻讀到空字串！且 n 個字元的 C 字串需要 n + 1 bytes。',
      solutionHtml: '(1) 第 <code>3</code> 行；(2) <code>n + 1</code>；(3) <code>getchar();</code>。',
      explain: '這是實習上機考第 2 題同學最常卡住的 2 個 Bug，考場遇到「還沒輸入字串程式就結束印出 0」八成就是忘了 getchar()！'
    }),

    12: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '實習紙筆・找錯改錯：遞迴無終止條件與錯誤運算',
      prompt: '下方計算 x^y 的遞迴函式會造成無限遞迴（Stack Overflow），請指出缺少終止條件並修正錯誤遞迴呼叫行。',
      code:
`long long power(int x, int y) {
    if (y == 1) return x;
    return x * power(x, y);
}`,
      fields: [
        { label: '(1) 造成無限遞迴（堆疊溢位）的錯誤行號是第幾行？', accept: ['3'], mode: 'num', placeholder: '行號' },
        { label: '(2) 第 3 行應修正為？', accept: ['return x * power(x, y - 1);', 'return x * power(x, y - 1)', 'return power(x, y - 1) * x;', 'return power(x, y - 1) * x'], mode: 'code', placeholder: 'return ...;' },
        { label: '(3) 若要同時支援 y == 0 的情況，第 2 行應改為 if (y == 0) return ?;（填數值）', accept: ['1'], mode: 'num', placeholder: '整數' }
      ],
      hint: '遞迴呼叫時問題規模必須往終止條件收斂（y - 1），寫成 power(x, y) 永遠不會變小！',
      solutionHtml: '(1) 第 <code>3</code> 行；(2) <code>return x * power(x, y - 1);</code>；(3) <code>1</code>。',
      explain: '設計遞迴兩大要件：(1) 正確的終止條件 Base Case；(2) 每次呼叫必須讓參數朝終止條件收斂。'
    }),

    13: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '實習紙筆・上機 8 題實戰觀念與雷點總檢（6 選複選題）',
      prompt: '針對《程式設計實習期末考 8 題》，下列哪些實作觀念「正確」？（複選）',
      mockTitle: '實習紙筆複選：上機 8 題關鍵觀念',
      mockPrompt: '請勾選所有正確的實習實作觀念（全對給分）。',
      options: [
        '題 1 讀入可能含空白的字串時，不可用 scanf("%s")，應使用 gets() 或 fgets()（並處理尾端 \\n）',
        '題 2 題目要求對字串 "23*T6 &62% r75" 輸出 31，表示是把每個單一數字字元轉數值後相加（2+3+6+6+2+7+5）',
        '題 3 若本文結尾為 "Give me some!" 且直接用 strcmp(word, "some") 未去除標點，會漏計 "some!" 而少算 1 次',
        '題 5 輸入日期 04/05/1999 代表「04 日 / 05 月 / 1999 年」，比較先後順序應先比年、再比月、最後比日',
        '題 8 判斷最多 1000 位數是否為 11 倍數，可直接用 unsigned long long 讀入後做 % 11',
        '題 6 與題 7 皆要求同時實作「遞迴函式」與「非遞迴函式」兩個版本'
      ],
      answers: [0, 1, 2, 3, 5],
      hint: '檢查 (E)：unsigned long long 最多只能裝 20 位數，1000 位大數遠遠超過上限，必須用 char a[1001] 讀入！',
      solutionHtml: '正確答案：<strong>A、B、C、D、F</strong>（僅 E 錯誤，1000 位大數必須使用字元陣列）。',
      explain: '一次總複習實習 8 題最容易失分的 5 大實作細節！'
    }),

    14: () => ({
      type: 'output-input',
      title: '實習紙筆・寫出執行結果：遞迴函式回傳值追蹤',
      prompt: '追蹤下方遞迴函式 f(4) 的展開過程，寫出印出的兩項數值。',
      code:
`int f(int n) {
    if (n <= 1) return 1;
    return n + f(n - 1);
}
int g(int n) {
    if (n <= 1) return 1;
    return n * g(n - 1);
}
int main() {
    printf("%d %d\\n", f(5), g(5));
    return 0;
}`,
      fields: [
        { label: 'f(5) 的回傳值（1+2+3+4+5）', accept: ['15'], mode: 'num', placeholder: '整數' },
        { label: 'g(5) 的回傳值（5!）', accept: ['120'], mode: 'num', placeholder: '整數' }
      ],
      hint: 'f(5) = 5+4+3+2+1 = 15；g(5) = 5×4×3×2×1 = 120。',
      solutionHtml: '<code>f(5) = 15</code>，<code>g(5) = 120</code>。',
      explain: '熟練追蹤遞迴展開與堆疊回推，不論紙筆或上機都能一眼看出正確結果。'
    }),

    15: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '實習紙筆・遞迴、動態配置與結構綜合檢核（7 選複選題）',
      prompt: '綜合檢驗程式設計實習期末考常見觀念，下列哪些敘述「正確」？（複選）',
      options: [
        '遞迴函式若缺少終止條件（Base Case），會導致無限呼叫並發生堆疊溢位（Stack Overflow）',
        '所有能用遞迴寫出的問題（如 x^y、GCD），在理論上都能改寫成迴圈（非遞迴）版本',
        '在 Windows 終端機測試 while (scanf(...) != EOF) 多重測資時，按 Ctrl+Z 再按 Enter 可送出 EOF 結束輸入',
        '實習題 2 使用 malloc 動態配置字串空間後，應於程式結束前呼叫 free() 釋放',
        '若用 fgets(s, 40, stdin) 讀入一行含空白字串，不會把換行符號 \\n 存進陣列中',
        '在歐幾里得輾轉相除法 gcd(12, 18) 中，即使第一個參數小於第二個，演算法仍能正確求得 6',
        '若 struct product 陣列長度為 5，合法索引為 items[0] 到 items[4]'
      ],
      answers: [0, 1, 2, 3, 5, 6],
      hint: '只有一項錯！fgets 會把換行字元 \\n 一起存進陣列中（跟 gets 不同），所以使用 fgets 後須手動去除尾端 \\n！',
      solutionHtml: '正確答案：<strong>A、B、C、D、F、G</strong>（僅 E 錯誤，fgets 會保留 \\n）。',
      explain: '實習上機＋紙筆最終通關檢核：涵蓋遞迴、EOF、fgets、malloc/free、GCD 與 struct 邊界！'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pick = lv % 5;
    if (pick === 0) return makePowerTracePuzzle(false);
    if (pick === 1) return makeGcdTracePuzzle(false);
    if (pick === 2) return STATIC_LEVELS[2]();
    if (pick === 3) return STATIC_LEVELS[13]();
    return STATIC_LEVELS[3]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'lab_bsearch') return STATIC_LEVELS[1]();
    if (id === 'lab_digsum') return STATIC_LEVELS[2]();
    if (id === 'lab_words') return STATIC_LEVELS[3]();
    if (id === 'lab_items') return STATIC_LEVELS[4]();
    if (id === 'lab_date') return STATIC_LEVELS[5]();
    if (id === 'lab_pow') return STATIC_LEVELS[6]();
    if (id === 'lab_gcd') return STATIC_LEVELS[7]();
    if (id === 'lab_mod11') return STATIC_LEVELS[8]();
    if (id === 'lab_pow_trace') return makePowerTracePuzzle(false);
    if (id === 'lab_gcd_trace') return makeGcdTracePuzzle(false);
    if (id === 'lab_debug') return STATIC_LEVELS[11]();
    if (id === 'lab_multi') return STATIC_LEVELS[13]();
    return makeGcdTracePuzzle(false);
  }

  function levelTag(lv) {
    const tags = {
      1: '上機題1', 2: '上機題2', 3: '上機題3', 4: '上機題4', 5: '上機題5',
      6: '上機題6', 7: '上機題7', 8: '上機題8', 9: '紙筆追蹤', 10: 'GCD追蹤',
      11: '紙筆改錯', 12: '遞迴改錯', 13: '6選複選', 14: '遞迴輸出', 15: '7選複選'
    };
    return tags[lv] || '實習綜合';
  }

  const mod = E.createModule({
    id: 'lab',
    containerId: 'subject-lab',
    title: '程式設計實習：上機 8 題實戰＋精簡紙筆',
    subtitle: '完整對齊《程式設計實習期末考部分題庫》8 題原題測資（自由沙盒內建 AC 檢驗器）＋ 實習精簡紙筆追蹤／改錯／複選',
    storageKey: 'cpp_prog_lab_v1',
    worldNames: [
      '世界 1：實習上機 8 題核心骨架 ＋ 7 關精簡紙筆（15 關）',
      '世界 2：實習期末無限變體演練'
    ],
    levelTag,
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });

  window.FinalLabModule = mod;
})();
