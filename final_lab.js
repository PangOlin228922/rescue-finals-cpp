// =========================================================================
// 模式 6：期末上機實戰 8 題精選＆遞迴呼叫堆疊（補救教學＆期末實習題庫）
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  // =========================================================================
  // 自由互動沙盒：Tab 1 遞迴呼叫堆疊動畫 ＋ Tab 2 上機實作 8 題寬鬆 AC 測資檢驗器
  // =========================================================================
  const LAB_JUDGE_PROBLEMS = [
    {
      id: 1,
      name: '題 1：遞迴與非遞迴計算 x^y',
      desc: '輸入多組 x y（y >= 0），依序輸出 x 的 y 次方結果。',
      sampleIn: '2 10\n3 0\n5 4\n',
      sampleOut: '1024\n1\n625\n'
    },
    {
      id: 2,
      name: '題 2：遞迴與非遞迴計算 GCD(P, Q)',
      desc: '輸入多組正整數 P Q，輸出最大公因數 GCD。',
      sampleIn: '48 18\n100 75\n17 13\n',
      sampleOut: '6\n25\n1\n'
    },
    {
      id: 3,
      name: '題 3：已排序字串陣列二分搜尋',
      desc: '5 筆排序字串 apple banana cherry mango peach，依序查詢 cherry 與 grape（找到印索引 0-based，找不到印 Not Found）。',
      sampleIn: '5\napple\nbanana\ncherry\nmango\npeach\ncherry\ngrape\n',
      sampleOut: '2\nNot Found\n'
    },
    {
      id: 4,
      name: '題 4：動態字串連續數字總和',
      desc: '輸入長度與字串，將字串中所有連續數字組成整數後相加。',
      sampleIn: '12\nab12c305d7\n',
      sampleOut: '324\n'
    },
    {
      id: 5,
      name: '題 5：英文句子單字個數計算',
      desc: '輸入含多重空白的英文句子，輸出單字總數。',
      sampleIn: '   Hello   C   programming   world!  \n',
      sampleOut: '4\n'
    },
    {
      id: 6,
      name: '題 6：商品最高價與最低價（指標陣列 / 結構）',
      desc: '輸入商品筆數與「名稱 價格」，依序輸出最高價商品與最低價商品（名稱 價格）。',
      sampleIn: '4\nPen 25\nNotebook 120\nEraser 15\nBag 890\n',
      sampleOut: 'Bag 890\nEraser 15\n'
    },
    {
      id: 7,
      name: '題 7：兩筆日期結構比較 (dd/mm/yyyy)',
      desc: '輸入三組兩筆日期，依序輸出 Before / After / Same。',
      sampleIn: '31/12/2025 01/01/2026\n15/06/2026 10/06/2026\n28/12/2026 28/12/2026\n',
      sampleOut: 'Before\nAfter\nSame\n'
    },
    {
      id: 8,
      name: '題 8：CPE 10460 You can say 11（大數）',
      desc: '讀入大數直到 0 結束，依題目格式輸出是否為 11 的倍數。',
      sampleIn: '112233\n30800\n2937\n323455693\n0\n',
      sampleOut: '112233 is a multiple of 11.\n30800 is a multiple of 11.\n2937 is a multiple of 11.\n323455693 is not a multiple of 11.\n'
    }
  ];

  function buildSandbox(container) {
    let activeTab = 'stack';
    let fnType = 'pow';
    let argA = 2, argB = 4;
    let trace = [];
    let step = 0;
    let judgeIdx = 0;
    let userOutText = '';
    let judgeVerdict = null;

    function buildTrace() {
      trace = [];
      if (fnType === 'pow') {
        const x = Math.max(-5, Math.min(9, argA));
        const y = Math.max(0, Math.min(6, argB));
        const frames = [];
        for (let k = y; k >= 0; k--) {
          frames.push({ label: `pow(${x}, ${k})`, status: k === 0 ? 'base' : 'call', ret: null });
          trace.push({
            frames: frames.map(f => Object.assign({}, f)),
            note: k === 0
              ? `抵達終止條件 (Base Case)：y == 0，回傳 1！`
              : `遞迴呼叫：pow(${x}, ${k}) 需要等 pow(${x}, ${k - 1}) 算完，壓入堆疊 (Push)。`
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
              ? `pow(${x}, 0) 彈出回傳 1`
              : `pow(${x}, ${curY}) 收到子結果，計算 ${x} × ${acc / x} = ${acc} 並回傳 (Pop)`
          });
        }
      } else {
        let p = Math.max(1, Math.min(999, Math.abs(argA) || 48));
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
          <button type="button" class="sub-tab-btn ${activeTab === 'stack' ? 'active' : ''}" data-lab-tab="stack">📚 遞迴 Call Stack 動畫</button>
          <button type="button" class="sub-tab-btn ${activeTab === 'judge' ? 'active' : ''}" data-lab-tab="judge">🧪 上機 8 題寬鬆 AC 測資檢驗器</button>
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
              <h3>上機實作測資寬鬆 AC 檢驗器（自動忽略多餘換行／空白／不可見字元）</h3>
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
              <label style="font-size:13px;font-weight:800;color:#0f172a;">貼上您的程式實際印出結果（多印換行、前後空白或 Tab 皆不影響 AC）：</label>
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
            if (fnType === 'pow') { argA = 2; argB = 4; } else { argA = 48; argB = 18; }
            buildTrace();
            render();
          });
        });
        container.querySelectorAll('[data-arg]').forEach(inp => {
          inp.addEventListener('change', e => {
            if (inp.dataset.arg === 'a') argA = Number(e.target.value) || 0;
            else argB = Number(e.target.value) || 0;
            buildTrace();
            render();
          });
        });
        container.querySelector('[data-st="prev"]').addEventListener('click', () => { if (step > 0) { step--; render(); } });
        container.querySelector('[data-st="next"]').addEventListener('click', () => { if (step < trace.length - 1) { step++; render(); } });
        container.querySelector('[data-st="reset"]').addEventListener('click', () => { step = 0; render(); });
      } else {
        const sel = container.querySelector('[data-judge-sel]');
        const ta = container.querySelector('[data-judge-out]');
        if (sel) sel.addEventListener('change', e => { judgeIdx = Number(e.target.value) || 0; userOutText = ''; judgeVerdict = null; render(); });
        if (ta) ta.addEventListener('input', e => { userOutText = e.target.value; });
        const copyBtn = container.querySelector('[data-judge-copy]');
        if (copyBtn) {
          copyBtn.addEventListener('click', () => {
            const prob = LAB_JUDGE_PROBLEMS[judgeIdx];
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(prob.sampleIn).then(() => { copyBtn.textContent = '✓ 已複製！'; setTimeout(() => { copyBtn.textContent = '📋 複製測資'; }, 1200); });
            }
          });
        }
        const runBtn = container.querySelector('[data-judge-run]');
        if (runBtn) {
          runBtn.addEventListener('click', () => {
            const prob = LAB_JUDGE_PROBLEMS[judgeIdx];
            judgeVerdict = E.compareOutputLoose(userOutText, prob.sampleOut);
            render();
          });
        }
        const clrBtn = container.querySelector('[data-judge-clear]');
        if (clrBtn) clrBtn.addEventListener('click', () => { userOutText = ''; judgeVerdict = null; render(); });
      }
    }

    buildTrace();
    render();
  }

  // =========================================================================
  // 關卡題庫：完整對應《期末考部分題庫》8 道上機題＋補救教學高頻實作
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'code-blank',
      title: '上機題 1：遞迴與非遞迴計算 x^y',
      prompt: '分別完成遞迴版 powerRec 與非遞迴迴圈版 powerIter（y >= 0，注意 y==0 時回傳 1）。',
      mockTitle: '遞迴與非遞迴次方函式實作',
      mockPrompt: '補完計算 x^y（y >= 0）的遞迴與迴圈版本關鍵敘述。',
      code:
`long long powerRec(int x, int y) {
    if (__BLANK_0__) return 1;
    return __BLANK_1__;
}
long long powerIter(int x, int y) {
    long long res = 1;
    for (int i = 0; i < y; i++) res *= __BLANK_2__;
    return res;
}`,
      tokens: ['y == 0', 'x * powerRec(x, y - 1)', 'x', 'y == 1', 'y * powerRec(x - 1, y)'],
      blanks: [
        { accept: ['y==0', '0==y'], width: 10 },
        { accept: ['x*powerRec(x,y-1)', 'powerRec(x,y-1)*x'], width: 24 },
        { accept: ['x'], width: 8 }
      ],
      hint: '任何非零數的 0 次方為 1；遞迴關係為 x^y = x * x^(y-1)。',
      solutionHtml: '(1) <code>y == 0</code>，(2) <code>x * powerRec(x, y - 1)</code>，(3) <code>x</code>。',
      explain: '忘記處理 y == 0 的終止條件會造成無限遞迴 Stack Overflow！'
    }),
    2: () => ({
      type: 'code-blank',
      title: '上機題 2：遞迴與非遞迴計算 GCD(P, Q)',
      prompt: '使用歐幾里得輾轉相除法，完成遞迴版與 while 迴圈版最大公因數函式。',
      mockTitle: '遞迴與非遞迴 GCD 實作',
      mockPrompt: '補完輾轉相除法計算 GCD(p, q) 之遞迴與迴圈實作。',
      code:
`int gcdRec(int p, int q) {
    if (p % q == 0) return __BLANK_0__;
    return gcdRec(__BLANK_1__, __BLANK_2__);
}
int gcdIter(int p, int q) {
    while (q != 0) {
        int r = p % q;
        p = q;
        q = __BLANK_3__;
    }
    return p;
}`,
      tokens: ['q', 'p', 'p % q', 'r'],
      blanks: [
        { accept: ['q'], width: 8 },
        { accept: ['q'], width: 8 },
        { accept: ['p%q'], width: 10 },
        { accept: ['r'], width: 8 }
      ],
      hint: '輾轉相除法核心：gcd(p, q) = gcd(q, p % q)，當餘數為 0 時除數 q 即為答案！',
      solutionHtml: '(1) <code>q</code>，(2) <code>q</code>，(3) <code>p % q</code>，(4) <code>r</code>。',
      explain: '就算一開始 p < q，第一輪 p % q == p 會自動把兩數交換過來！'
    }),
    3: () => ({
      type: 'output-input',
      title: '遞迴呼叫次數與執行追蹤',
      prompt: '追蹤 gcdRec(48, 18)（依上題定義：if (p % q == 0) return q; else return gcdRec(q, p % q);），寫出回傳值與總共呼叫 gcdRec 的次數。',
      mockTitle: 'GCD 遞迴呼叫深度追蹤',
      mockPrompt: '依下方遞迴函式計算 gcdRec(48, 18) 的回傳值與總呼叫次數。',
      code:
`int gcdRec(int p, int q) {
    if (p % q == 0) return q;
    return gcdRec(q, p % q);
}
// 追蹤呼叫：gcdRec(48, 18);`,
      fields: [
        { label: 'gcdRec(48, 18) 回傳值', accept: ['6'], mode: 'num' },
        { label: '總呼叫次數（含最初的 gcdRec(48, 18)）', accept: ['3'], mode: 'num' }
      ],
      hint: '依序展開：gcd(48, 18) → gcd(18, 12) → gcd(12, 6)，此時 12%6==0 回傳 6！',
      solutionHtml: '回傳值 = <code>6</code>，共呼叫 <code>3</code> 次：(48,18) → (18,12) → (12,6)。',
      explain: '手算遞迴追蹤時，直接依序列出每層參數即可零失誤求出答案與次數。'
    }),
    4: () => ({
      type: 'code-blank',
      title: '上機題 3：已排序字串陣列二分搜尋完整實作',
      prompt: '補完已排序字串陣列 names[0..n-1] 的二分搜尋與輸出（找到印索引，找不到印 Not Found）。',
      mockTitle: '字串陣列二分搜尋實作',
      mockPrompt: '補完已排序字串陣列二分搜尋之比較與結果輸出邏輯。',
      code:
`int left = 0, right = n - 1, pos = -1;
while (left <= right) {
    int mid = (left + right) / 2;
    int c = __BLANK_0__;
    if (c == 0) { pos = mid; __BLANK_1__; }
    else if (c > 0) right = mid - 1;
    else left = mid + 1;
}
if (pos != -1) printf("%d\\n", pos);
else printf("Not Found\\n");`,
      tokens: ['strcmp(names[mid], target)', 'break', 'continue', 'return 0'],
      blanks: [
        { accept: ['strcmp(names[mid],target)'], width: 26 },
        { accept: ['break'], width: 10 }
      ],
      hint: '找到後存下 pos = mid 並立即跳出 while 迴圈避免無窮迴圈！',
      solutionHtml: '(1) <code>strcmp(names[mid], target)</code>，(2) <code>break</code>。',
      explain: '二分搜尋命中時若忘記 break 或 return，left 與 right 不會變動就會變成無窮迴圈！'
    }),
    5: () => ({
      type: 'code-blank',
      title: '上機題 4：動態配置字串並累加所有連續數字總和',
      prompt: '輸入長度 n 與字串，動態配置記憶體後掃描字串，把連續數字組成完整整數後全部相加（例："a12b34" → 46）。',
      mockTitle: '動態字串連續數字總和實作',
      mockPrompt: '補完動態配置字串與累加連續數字（含尾端數字收尾）的關鍵程式碼。',
      code:
`char *s = (char *)malloc(sizeof(char) * (__BLANK_0__));
getchar();
fgets(s, n + 1, stdin);
int sum = 0, cur = 0;
for (int i = 0; s[i] != '\\0'; i++) {
    if (isdigit((unsigned char)s[i])) {
        cur = cur * 10 + (__BLANK_1__);
    } else {
        sum += cur;
        cur = __BLANK_2__;
    }
}
sum += __BLANK_3__; // 若字串以數字結尾，務必補加最後一段！
free(s);`,
      blanks: [
        { accept: ['n+1', '1+n'], width: 10 },
        { accept: ["s[i]-'0'", 's[i]-48'], width: 12 },
        { accept: ['0'], width: 8 },
        { accept: ['cur'], width: 8 }
      ],
      hint: '遇到非數字時結算 cur 並歸零；迴圈結束後如果字串最後一位剛好是數字，別忘了再加一次 cur！',
      solutionHtml: "(1) <code>n + 1</code>，(2) <code>s[i] - '0'</code>，(3) <code>0</code>，(4) <code>cur</code>。",
      explain: '這題結合了動態配置 + getchar + 狀態機累加，最後一行 sum += cur 是最常漏寫的失分點！'
    }),
    6: () => ({
      type: 'code-blank',
      title: '上機題 5：計算英文句子單字個數（狀態機法）',
      prompt: '補完計算一行英文句子中「單字總數」的程式碼（可能含多個連續空白或前後空白）。',
      mockTitle: '英文句子單字計數狀態機',
      mockPrompt: '補完可處理多重空白之英文單字計數狀態機條件。',
      code:
`int words = 0, inWord = 0;
for (int i = 0; line[i] != '\\0'; i++) {
    if (isalpha((unsigned char)line[i])) {
        if (!inWord) {
            words++;
            inWord = __BLANK_0__;
        }
    } else {
        inWord = __BLANK_1__;
    }
}`,
      blanks: [
        { accept: ['1'], width: 8 },
        { accept: ['0'], width: 8 }
      ],
      hint: '只有在「剛從非字母踏入字母」的那一瞬間（!inWord）才把 words++ 並把旗標設為 1。',
      solutionHtml: '(1) <code>1</code>，(2) <code>0</code>。',
      explain: '使用 inWord 旗標可完美抵抗開頭空白、結尾空白與中間多個連續空白！'
    }),
    7: () => ({
      type: 'code-blank',
      title: '上機題 6：商品最高與最低價（動態配置結構陣列版）',
      prompt: '動態配置 n 筆 struct Item 結構陣列，讀入名稱與價格後找出最貴與最便宜商品並釋放記憶體。',
      mockTitle: '動態結構陣列極值搜尋實作',
      mockPrompt: '補完動態配置 struct Item 陣列、更新極值索引與釋放記憶體之程式碼。',
      code:
`struct Item { char name[30]; int price; };
struct Item *arr = (struct Item *)malloc(__BLANK_0__ * n);
for (int i = 0; i < n; i++) scanf("%s %d", arr[i].name, __BLANK_1__);
int hi = 0, lo = 0;
for (int i = 1; i < n; i++) {
    if (arr[i].price > arr[hi].price) hi = i;
    if (arr[i].price < arr[lo].price) lo = __BLANK_2__;
}
free(__BLANK_3__);`,
      blanks: [
        { accept: ['sizeof(struct Item)', 'sizeof(*arr)'], width: 22 },
        { accept: ['&arr[i].price'], width: 16 },
        { accept: ['i'], width: 8 },
        { accept: ['arr'], width: 8 }
      ],
      hint: 'arr[i].name 是字元陣列不加 &，但 arr[i].price 是 int 務必要加 &！',
      solutionHtml: '(1) <code>sizeof(struct Item)</code>，(2) <code>&arr[i].price</code>，(3) <code>i</code>，(4) <code>arr</code>。',
      explain: '期末實習題庫要求比較「指標陣列版」與「結構版」，結構版能將名稱與價格打包管理更清晰。'
    }),
    8: () => ({
      type: 'output-input',
      title: '上機題 7 & 8 綜合輸出檢核（日期比較＋大數 11 倍數）',
      prompt: '依期末題庫規格判斷以下兩筆測資的正確輸出：(1) 兩日期 31/12/2025 與 01/01/2026（前者相對後者為 Before / After / Same？）；(2) 大數 112233 是否為 11 的倍數（填 Yes 或 No）？',
      mockTitle: '日期比較與大數 11 倍數判讀',
      mockPrompt: '判斷：(1) 31/12/2025 相對於 01/01/2026 之輸出（Before/After/Same）；(2) 112233 是否為 11 倍數（Yes/No）。',
      fields: [
        { label: '(1) 31/12/2025 相對 01/01/2026', accept: ['Before'], mode: 'output' },
        { label: '(2) 112233 是否為 11 倍數（Yes / No）', accept: ['Yes'], mode: 'output' }
      ],
      hint: '2025 < 2026 所以是 Before；112233 奇數位和 1+2+3=6、偶數位和 1+2+3=6，差為 0 可被 11 整除！',
      solutionHtml: '(1) <code>Before</code>；(2) <code>Yes</code>（(1+2+3)-(1+2+3)=0，0%11==0）。',
      explain: '日期比較以年份最優先；11 倍數只要奇數位與偶數位和之差是 11 的倍數（包含 0 與負數如 -11）即成立。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const keys = Object.keys(STATIC_LEVELS);
    return STATIC_LEVELS[keys[(lv - 1) % keys.length]]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'lab_pow') return STATIC_LEVELS[1]();
    if (id === 'lab_gcd') return STATIC_LEVELS[2]();
    if (id === 'lab_bsearch') return STATIC_LEVELS[4]();
    if (id === 'lab_digsum') return STATIC_LEVELS[5]();
    if (id === 'lab_words') return STATIC_LEVELS[6]();
    return STATIC_LEVELS[7]();
  }

  const TAGS = ['x^y遞迴', 'GCD遞迴', '遞迴追蹤', '字串二分', '動態數字和', '單字計數', '商品結構', '綜合判讀'];

  window.FinalLabModule = E.createModule({
    id: 'lab',
    containerId: 'subject-lab',
    title: '期末上機 8 題實戰＆遞迴呼叫堆疊（補救＆實習題庫）',
    subtitle: '內建遞迴 Call Stack 動畫模擬器，並把期末上機 8 道必考題一次寫到滾瓜爛熟！',
    storageKey: 'cpp_prog_lab_v1',
    worldNames: ['世界 1：期末上機 8 題全攻略', '世界 2：上機無限複習'],
    levelTag: lv => TAGS[(lv - 1) % TAGS.length],
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });
})();
