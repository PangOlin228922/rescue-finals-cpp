// =========================================================================
// 模式 3：Ch8（上）指標追蹤表、參數傳遞三法與指標算術
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // 繪製 SVG 指標記憶體示意圖（a @ 0xFF6C, b @ 0xFF68, ptr1, ptr2）
  function buildPointerSvg(st) {
    // st: { a, b, p1Target: null|'a'|'b', p2Target: null|'a'|'b', addrA, addrB }
    const addrA = st.addrA || '0xFF6C';
    const addrB = st.addrB || '0xFF68';
    const p1Text = st.p1Target === 'a' ? addrA : (st.p1Target === 'b' ? addrB : 'NULL');
    const p2Text = st.p2Target === 'a' ? addrA : (st.p2Target === 'b' ? addrB : 'NULL');

    let arrows = '';
    if (st.p1Target === 'a') {
      arrows += `<path d="M 155 130 C 155 95, 130 95, 130 78" fill="none" stroke="#2563eb" stroke-width="2.5" marker-end="url(#arr-blue)" />`;
    } else if (st.p1Target === 'b') {
      arrows += `<path d="M 175 130 C 210 100, 290 100, 310 78" fill="none" stroke="#2563eb" stroke-width="2.5" marker-end="url(#arr-blue)" />`;
    }
    if (st.p2Target === 'a') {
      arrows += `<path d="M 305 130 C 260 102, 165 102, 145 78" fill="none" stroke="#7c3aed" stroke-width="2.5" marker-end="url(#arr-purple)" />`;
    } else if (st.p2Target === 'b') {
      arrows += `<path d="M 325 130 C 325 95, 325 95, 325 78" fill="none" stroke="#7c3aed" stroke-width="2.5" marker-end="url(#arr-purple)" />`;
    }

    return `
      <div class="svg-box">
        <svg viewBox="0 0 460 198" width="440" height="190">
          <defs>
            <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
            </marker>
            <marker id="arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#7c3aed" />
            </marker>
          </defs>
          <!-- 變數 a -->
          <text x="130" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#64748b">位址 ${addrA}</text>
          <rect x="75" y="28" width="110" height="46" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2" />
          <text x="92" y="56" font-size="13" font-weight="800" fill="#1e3a8a">a</text>
          <text x="142" y="57" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">${st.a}</text>

          <!-- 變數 b -->
          <text x="325" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#64748b">位址 ${addrB}</text>
          <rect x="270" y="28" width="110" height="46" rx="8" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2.2" />
          <text x="287" y="56" font-size="13" font-weight="800" fill="#5b21b6">b</text>
          <text x="337" y="57" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">${st.b}</text>

          <!-- 指標 ptr1 -->
          <rect x="75" y="132" width="130" height="44" rx="8" fill="#ffffff" stroke="#2563eb" stroke-width="2" />
          <text x="86" y="159" font-size="12.5" font-weight="800" fill="#2563eb">ptr1</text>
          <text x="158" y="159" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${p1Text}</text>

          <!-- 指標 ptr2 -->
          <rect x="260" y="132" width="130" height="44" rx="8" fill="#ffffff" stroke="#7c3aed" stroke-width="2" />
          <text x="271" y="159" font-size="12.5" font-weight="800" fill="#7c3aed">ptr2</text>
          <text x="343" y="159" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${p2Text}</text>

          ${arrows}
        </svg>
      </div>
    `;
  }

  // =========================================================================
  // 自由互動沙盒：SVG 指標記憶體步進追蹤器 ＋ 參數傳遞/指標算術對照
  // =========================================================================
  function buildSandbox(container) {
    container.innerHTML = `
      <div class="sub-tabs" style="padding-top:0;border-top:none;">
        <button type="button" class="sub-tab-btn active" data-sb="trace">🎯 SVG 指標記憶體追蹤動畫（Ch8 講義經典）</button>
        <button type="button" class="sub-tab-btn" data-sb="pass">🔁 三種參數傳遞 & 指標算術</button>
      </div>
      <div data-sb-body="trace"></div>
      <div data-sb-body="pass" class="hidden"></div>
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

    // --- Tab 1: Ch8 p.11-13 經典逐步執行 ---
    const trBox = container.querySelector('[data-sb-body="trace"]');
    const STEPS = [
      { code: 'int a = 5, b = 10, *ptr1 = NULL, *ptr2 = NULL;', a: 5, b: 10, p1Target: null, p2Target: null, note: '初始化 a=5 (0xFF6C)、b=10 (0xFF68)，兩指標皆為 NULL。' },
      { code: 'ptr1 = &a;', a: 5, b: 10, p1Target: 'a', p2Target: null, note: 'ptr1 指向 a 的位址 0xFF6C，故 *ptr1 == 5。' },
      { code: 'ptr2 = &b;', a: 5, b: 10, p1Target: 'a', p2Target: 'b', note: 'ptr2 指向 b 的位址 0xFF68，故 *ptr2 == 10。' },
      { code: '*ptr1 = 13;', a: 13, b: 10, p1Target: 'a', p2Target: 'b', note: '透過 *ptr1 修改所指記憶體內容 → a 變成 13！' },
      { code: 'ptr1 = ptr2;', a: 13, b: 10, p1Target: 'b', p2Target: 'b', note: '指標指派：ptr1 改指向 ptr2 所指位址（b 的 0xFF68），現在 ptr1 與 ptr2 同指 b！' },
      { code: '*ptr2 = *ptr1 + 8;', a: 13, b: 18, p1Target: 'b', p2Target: 'b', note: '*ptr1 與 *ptr2 都是 b(10)，計算 10 + 8 = 18 寫回 b！' },
      { code: 'ptr1 = &a; *ptr1 = *ptr2 + 2;', a: 20, b: 18, p1Target: 'a', p2Target: 'b', note: 'ptr1 指回 a，將 *ptr2(18) + 2 = 20 寫入 a。' }
    ];
    let stepIdx = 0;

    function renderTrace() {
      const st = STEPS[stepIdx];
      const deref1 = st.p1Target === 'a' ? st.a : (st.p1Target === 'b' ? st.b : '—');
      const deref2 = st.p2Target === 'a' ? st.a : (st.p2Target === 'b' ? st.b : '—');
      const linesHtml = STEPS.map((s, idx) => `<span class="code-line ${idx === stepIdx ? 'is-active' : ''}">${idx + 1}. ${E.escHtml(s.code)}</span>`).join('');

      trBox.innerHTML = `
        <div class="sandbox-panel">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
            <h3>指標與記憶體位址即時變化（步驟 ${stepIdx + 1} / ${STEPS.length}）</h3>
            <div class="controls-group">
              <button type="button" class="btn" data-tr-prev ${stepIdx === 0 ? 'disabled' : ''}>‹ 上一步</button>
              <button type="button" class="btn primary" data-tr-next ${stepIdx === STEPS.length - 1 ? 'disabled' : ''}>下一步 ›</button>
              <button type="button" class="btn" data-tr-reset>↺ 重設</button>
            </div>
          </div>
          <div class="sandbox-grid" style="align-items:start;">
            <div class="code-shell"><pre>${linesHtml}</pre></div>
            <div>
              ${buildPointerSvg(st)}
              <div style="margin-top:8px;padding:9px 12px;border-radius:8px;background:#ffffff;border:1px solid #bfdbfe;font-size:13px;font-weight:700;color:#1e3a8a;">
                ${E.escHtml(st.note)}<br>
                <span class="mono" style="color:#0f172a;">目前狀態：a=${st.a}, b=${st.b}, *ptr1=${deref1}, *ptr2=${deref2}</span>
              </div>
            </div>
          </div>
        </div>
      `;
      trBox.querySelector('[data-tr-prev]').addEventListener('click', () => { if (stepIdx > 0) { stepIdx--; renderTrace(); } });
      trBox.querySelector('[data-tr-next]').addEventListener('click', () => { if (stepIdx < STEPS.length - 1) { stepIdx++; renderTrace(); } });
      trBox.querySelector('[data-tr-reset]').addEventListener('click', () => { stepIdx = 0; renderTrace(); });
    }
    renderTrace();

    // --- Tab 2: 參數傳遞三法 & 指標算術計算器 ---
    const passBox = container.querySelector('[data-sb-body="pass"]');
    let baseAddr = 1000;
    let ptrType = 'int';
    let offsetK = 4;

    function renderPass() {
      const sz = ptrType === 'char' ? 1 : (ptrType === 'int' ? 4 : 8);
      const newAddr = baseAddr + offsetK * sz;
      passBox.innerHTML = `
        <div class="sandbox-grid">
          <div class="sandbox-panel">
            <h3>三種參數傳遞快速對照</h3>
            <table class="grid-table">
              <thead><tr><th>方式</th><th>呼叫端</th><th>函式參數</th><th>改動原變數？</th></tr></thead>
              <tbody>
                <tr><td class="row-head">傳值 (Value)</td><td class="mono">f(x)</td><td class="mono">int a</td><td style="color:#dc2626;font-weight:800;">否（改複本）</td></tr>
                <tr><td class="row-head">傳址 (Address)</td><td class="mono">f(&x)</td><td class="mono">int *a</td><td style="color:#15803d;font-weight:800;">是（改 *a）</td></tr>
                <tr><td class="row-head">傳參考 (Ref, C++)</td><td class="mono">f(x)</td><td class="mono">int &a</td><td style="color:#15803d;font-weight:800;">是（別名）</td></tr>
              </tbody>
            </table>
          </div>

          <div class="sandbox-panel">
            <h3>指標算術位移計算器（ptr + k）</h3>
            <div class="controls-group">
              <label style="font-size:12.5px;font-weight:700;">型別：
                <select class="match-select" style="min-width:110px;" data-pt-type>
                  <option value="char" ${ptrType === 'char' ? 'selected' : ''}>char* (1B)</option>
                  <option value="int" ${ptrType === 'int' ? 'selected' : ''}>int* (4B)</option>
                  <option value="double" ${ptrType === 'double' ? 'selected' : ''}>double* (8B)</option>
                </select>
              </label>
              <label style="font-size:12.5px;font-weight:700;">k =
                <input type="number" class="cell-input" data-pt-k value="${offsetK}" />
              </label>
            </div>
            <div style="background:#ffffff;border:1px solid #bfdbfe;border-radius:8px;padding:10px 12px;font-size:13.5px;font-weight:700;">
              起始位址 ptr = <span class="mono">${baseAddr}</span><br>
              ptr + (${offsetK}) = ${baseAddr} + (${offsetK}) × sizeof(${ptrType}) = ${baseAddr} + ${offsetK * sz} = <span class="mono" style="color:#1d4ed8;font-size:16px;">${newAddr}</span>
            </div>
          </div>
        </div>
      `;
      passBox.querySelector('[data-pt-type]').addEventListener('change', e => { ptrType = e.target.value; renderPass(); });
      passBox.querySelector('[data-pt-k]').addEventListener('input', e => { offsetK = Number(e.target.value) || 0; renderPass(); });
    }
    renderPass();
  }

  // =========================================================================
  // 動態題目產生器：指標追蹤表 / 三法混合追蹤 / 指標算術
  // =========================================================================
  function makePointerTablePuzzle(isHard) {
    const a0 = randInt(4, 12);
    const b0 = randInt(15, 25);
    const set1 = randInt(30, 45);
    const add2 = randInt(5, 11);
    const a1 = set1;
    const b2 = b0 + add2;
    const a3 = isHard ? b2 * 2 : b2 + 3;
    const code =
`int a = ${a0}, b = ${b0}, *p1, *p2;  // &a = 0x100, &b = 0x200
p1 = &a; p2 = &b;
*p1 = ${set1};                       // 步驟 1
p1 = p2;
*p2 = *p1 + ${add2};                  // 步驟 2
p1 = &a; *p1 = ${isHard ? '*p2 * 2' : '*p2 + 3'};             // 步驟 3`;
    return {
      type: 'table-fill',
      title: '指標記憶體追蹤表（步驟推演）',
      prompt: '依據下方 C 程式（假設 &a = 0x100, &b = 0x200），填寫每個步驟執行結束後各變數與依址取值的值。',
      mockTitle: '指標變數狀態追蹤表',
      mockPrompt: '假設 &a = 0x100、&b = 0x200，填寫下方各步驟結束後的狀態。',
      visualHtml: `<div class="code-shell"><pre>${E.escHtml(code)}</pre></div>`,
      firstColHead: true,
      headers: ['執行完畢', 'a', 'b', 'p1 (位址)', '*p1', '*p2'],
      rows: [
        ['步驟 1', { blank: true, accept: [String(a1)], mode: 'num' }, String(b0), '0x100', { blank: true, accept: [String(a1)], mode: 'num' }, String(b0)],
        ['步驟 2', String(a1), { blank: true, accept: [String(b2)], mode: 'num' }, { blank: true, accept: ['0x200', '200'], mode: 'hex' }, { blank: true, accept: [String(b2)], mode: 'num' }, { blank: true, accept: [String(b2)], mode: 'num' }],
        ['步驟 3', { blank: true, accept: [String(a3)], mode: 'num' }, String(b2), { blank: true, accept: ['0x100', '100'], mode: 'hex' }, { blank: true, accept: [String(a3)], mode: 'num' }, String(b2)]
      ],
      hint: '步驟 2 執行 p1 = p2 後，p1 與 p2 都指向 b (0x200)，所以 *p1 與 *p2 都是 b！',
      solutionHtml: `步驟1: a=${a1}, *p1=${a1}｜步驟2: b=${b2}, p1=0x200, *p1=${b2}, *p2=${b2}｜步驟3: a=${a3}, p1=0x100, *p1=${a3}。`,
      explain: 'p1 = p2 改變的是指標存的「位址」，*p1 = ... 改變的才是所指記憶體的「值」。'
    };
  }

  function makeThreeWayCallPuzzle() {
    const x0 = randInt(2, 6), y0 = randInt(3, 7), z0 = randInt(4, 9);
    const x1 = x0 + 5, y1 = y0 + 5, z1 = z0 + 5;
    const ret = x1 + y1 + z1;
    const code =
`int fun(int a, int *b, int &c) {
    a += 5;
    *b += 5;
    c += 5;
    return a + *b + c;
}
int main() {
    int x = ${x0}, y = ${y0}, z = ${z0};
    int r = fun(x, &y, z);
    cout << x << " " << y << " " << z << " " << r;
}`;
    return {
      type: 'output-input',
      title: '傳值 / 傳址 / 傳參考三法混合追蹤（必考）',
      prompt: '追蹤 fun(int a, int *b, int &c) 呼叫後的輸出結果（請填入四個整數，以空白隔開）。',
      mockTitle: '混合參數傳遞輸出追蹤',
      mockPrompt: '寫出下方 C++ 程式 cout 輸出的四個整數（空白隔開）。',
      code,
      fields: [{ label: '程式輸出（x y z r）', accept: [`${x0} ${y1} ${z1} ${ret}`], mode: 'output' }],
      hint: 'a 是傳值（x 不變），*b 是傳址（y 會變），&c 是傳參考（z 會變），但回傳值 r 是用函式內更新後的 a+*b+c！',
      solutionHtml: `x=${x0}（傳值不變）, y=${y1}（傳址+5）, z=${z1}（傳參考+5）, r=${x1}+${y1}+${z1}=${ret} → <code>${x0} ${y1} ${z1} ${ret}</code>。`,
      explain: '傳值改不動呼叫端變數，但函式內部的區域變數 a 本身確實有 +5，因此會影響 return 值！'
    };
  }

  function makePtrArithPuzzle() {
    const start = randInt(2, 5);
    const a = [0, 1, 2, 3, 4].map(i => i + start);
    const expr1 = a[0] + a[4];
    const expr2 = a[0] + a[1] + a[2] + (a[0] + 3);
    const code =
`int a[5];
for (int i = 0; i < 5; i++) a[i] = i + ${start};
printf("%d\\n", *a + a[4]);
printf("%d\\n", *a + a[1] + *(a + 2) + (*a + 3));`;
    return {
      type: 'output-input',
      title: '*(a+k) 與 (*a+k) 陷阱追蹤（Ch8 講義原題）',
      prompt: '注意括號位置差異！計算下方兩行 printf 的輸出結果。',
      mockTitle: '指標與陣列運算式追蹤',
      mockPrompt: '計算下方程式兩行 printf 的輸出整數。',
      code,
      fields: [
        { label: '第 1 行輸出 *a + a[4]', accept: [String(expr1)], mode: 'num' },
        { label: '第 2 行輸出 *a + a[1] + *(a+2) + (*a + 3)', accept: [String(expr2)], mode: 'num' }
      ],
      hint: '*(a + 2) 是取 a[2]；但 (*a + 3) 是把 a[0] 的值加上 3！',
      solutionHtml: `陣列為 {${a.join(',')}}：第 1 行 = ${a[0]}+${a[4]} = <code>${expr1}</code>；第 2 行 = ${a[0]}+${a[1]}+${a[2]}+(${a[0]}+3) = <code>${expr2}</code>。`,
      explain: '*(a+k) 等價於 a[k]；(*a+k) 等價於 a[0]+k，一對括號之差意義完全不同！'
    };
  }

  const STATIC_LEVELS = {
    1: () => ({
      type: 'choice',
      title: 'sizeof(ptr) 與 sizeof(*ptr) 必考觀念',
      prompt: '在 64 位元作業系統中，宣告 int *pi; char *pc; double *pd; 下列哪組結果正確？',
      options: [
        'sizeof(pi) == sizeof(pc) == sizeof(pd) == 8；而 sizeof(*pi)=4, sizeof(*pc)=1, sizeof(*pd)=8',
        'sizeof(pi)=4, sizeof(pc)=1, sizeof(pd)=8',
        'sizeof(*pi) == sizeof(*pc) == sizeof(*pd) == 8',
        'char 指標只佔 1 byte，int 指標佔 4 bytes'
      ],
      answer: 0,
      hint: '所有型別的指標變數本身存的都是「記憶體位址」，所以在同一系統大小完全相同（32位元4B / 64位元8B）。',
      solutionHtml: '答案：(A)。指標本身大小相同（皆為系統位址寬度），解參考 <code>*p</code> 才看所指資料型別大小。',
      explain: '指標變數存的是位址，故 sizeof(ptri) == sizeof(ptrc)；但 sizeof(*ptri)=4, sizeof(*ptrc)=1。'
    }),
    2: () => ({
      type: 'code-blank',
      title: '取址運算子 & 與依址取值 * 基礎',
      prompt: '讓指標 p 指向整數變數 x，並透過指標 p 將 x 的數值改成 99。',
      code:
`int x = 10;
int *p = __BLANK_0__;
__BLANK_1__ = 99;`,
      tokens: ['&x', 'x', '*p', 'p', '&p'],
      blanks: [
        { accept: ['&x'], width: 10 },
        { accept: ['*p'], width: 10 }
      ],
      hint: '& 取得變數位址，* 透過指標存取該位址儲存的數值。',
      solutionHtml: '(1) <code>&x</code>，(2) <code>*p</code>。',
      explain: 'int *p = &x 初始化指標指向 x，之後 *p 即等同變數 x。'
    }),
    3: () => makePointerTablePuzzle(false),
    4: () => ({
      type: 'code-blank',
      title: '修正傳值錯誤：實作正確 swap 交換函式',
      prompt: '直接傳值 void swap(int a, int b) 無法交換主程式變數，請以「傳址呼叫 (Call by Address)」完成 swap 並於 main 呼叫。',
      mockTitle: '傳址呼叫 swap 交換實作',
      mockPrompt: '以指標參數實作 swap 函式並寫出 main 中的正確呼叫方式。',
      code:
`void swap(int *a, int *b) {
    int tmp = __BLANK_0__;
    *a = __BLANK_1__;
    *b = tmp;
}
int main() {
    int x = 3, y = 8;
    swap(__BLANK_2__, __BLANK_3__);
}`,
      tokens: ['*a', '*b', 'a', 'b', '&x', '&y', 'x', 'y'],
      blanks: [
        { accept: ['*a'], width: 8 },
        { accept: ['*b'], width: 8 },
        { accept: ['&x'], width: 8 },
        { accept: ['&y'], width: 8 }
      ],
      hint: '函式內要用 *a、*b 讀寫原變數的值；呼叫端則必須傳入 &x、&y。',
      solutionHtml: '(1) <code>*a</code>，(2) <code>*b</code>，(3) <code>&x</code>，(4) <code>&y</code>。',
      explain: '傳址呼叫是 C 語言讓函式修改外部變數的標準做法。'
    }),
    5: () => makeThreeWayCallPuzzle(),
    6: () => ({
      type: 'code-blank',
      title: '利用指標一次回傳多個結果（矩形面積與周長）',
      prompt: '完成函式 rect，同時透過指標參數回傳長方形的面積 (*area) 與周長 (*peri)。',
      mockTitle: '指標多值回傳實作（面積與周長）',
      mockPrompt: '補完 rect 函式，透過指標回傳矩形面積與周長，並補完 main 呼叫。',
      code:
`void rect(int w, int h, int *area, int *peri) {
    __BLANK_0__ = w * h;
    __BLANK_1__ = 2 * (w + h);
}
int main() {
    int a, p;
    rect(6, 4, __BLANK_2__, __BLANK_3__);
}`,
      blanks: [
        { accept: ['*area'], width: 10 },
        { accept: ['*peri'], width: 10 },
        { accept: ['&a'], width: 8 },
        { accept: ['&p'], width: 8 }
      ],
      hint: '函式只能有一個 return 值，想回傳多個結果就靠傳址寫入 *area 與 *peri。',
      solutionHtml: '(1) <code>*area</code>，(2) <code>*peri</code>，(3) <code>&a</code>，(4) <code>&p</code>。',
      explain: '與講義中的 rect 與同時回傳 GCD/LCM 同理，透過指標參數即可回傳多個計算結果。'
    }),
    7: () => ({
      type: 'table-fill',
      title: '指標算術位移計算（int* vs double* vs char*）',
      prompt: '假設起始記憶體位址皆為 1000（十進位），sizeof(char)=1, sizeof(int)=4, sizeof(double)=8。填入加減後的十進位位址！',
      mockTitle: '指標算術記憶體位址計算',
      mockPrompt: '起始位址皆為 1000（char=1B, int=4B, double=8B），計算各指標算術結果位址。',
      firstColHead: true,
      headers: ['指標型別與算式', '新位址（十進位）'],
      rows: [
        ['char *pc = 1000;  pc + 5', { blank: true, accept: ['1005'], mode: 'num' }],
        ['int *pi = 1000;   pi + 4', { blank: true, accept: ['1016'], mode: 'num' }],
        ['double *pd = 1000; pd + 4', { blank: true, accept: ['1032'], mode: 'num' }],
        ['int *pi = 1000;   pi - 2', { blank: true, accept: ['992'], mode: 'num' }]
      ],
      hint: 'ptr + k 的實際位址變化量是 k × sizeof(*ptr)！',
      solutionHtml: 'pc+5 = <code>1005</code>，pi+4 = <code>1016</code>，pd+4 = <code>1032</code>，pi-2 = <code>992</code>。',
      explain: '指標算術會自動乘上所指型別的位元組大小。'
    }),
    8: () => makePtrArithPuzzle(),
    9: () => ({
      type: 'choice',
      title: 'NULL 指標與 const 指標安全規則',
      prompt: '關於下列指標敘述，何者會導致「編譯錯誤」或「執行期崩潰 (Segmentation Fault)」？',
      options: [
        'int *p = NULL; *p = 10;（對 NULL 解參考會造成執行期崩潰）',
        'const int *p = &a; p = &b;（改指向其他位址）',
        'int a[5]; int *p = a; p[2] = 9;',
        'int *p = &a[0]; *(p + 2) = 9;'
      ],
      answer: 0,
      hint: 'NULL 指標沒有指向合法記憶體，絕不可對其執行 *p；而 const int *p 限制的是不能改 *p，仍可改變 p 指向！',
      solutionHtml: '答案：(A)。對 NULL 指標解參考會引發 Segmentation Fault；(B) 合法，因為 const 修飾的是 *p 而非 p 本身。',
      explain: 'const int *p 表示「不能透過 p 修改所指內容」，但 p 本身可以指向其他變數。'
    }),
    10: () => makePointerTablePuzzle(true),
    11: () => ({
      type: 'match',
      title: '陣列與指標五種等價存取配對',
      prompt: '已知 int a[5] = {10, 20, 30, 40, 50}; int *p = a; 請選出每個表示式的實際結果或意義。',
      mockTitle: '陣列指標等價表示法判斷',
      mockPrompt: '已知 int a[5] = {10, 20, 30, 40, 50}; int *p = a; 為左側各表示式選擇正確結果。',
      choices: ['40（即 a[3]）', '13（即 a[0] + 3）', '&a[3]（第 3 格位址）', '編譯錯誤（陣列名為常數指標不可 ++）'],
      items: [
        { left: '*(p + 3)', answer: '40（即 a[3]）' },
        { left: '(*p + 3)', answer: '13（即 a[0] + 3）' },
        { left: 'a + 3', answer: '&a[3]（第 3 格位址）' },
        { left: 'a++', answer: '編譯錯誤（陣列名為常數指標不可 ++）' }
      ],
      hint: '陣列名稱 a 是「常數指標」，可以寫 a+3 或 p++，但絕不能寫 a++！',
      solutionHtml: '*(p+3)→40；(*p+3)→13；a+3→&a[3]；a++→編譯錯誤。',
      explain: '陣列名稱代表固定起始位址，不可被遞增修改，但一般指標變數 p 可以執行 p++。'
    }),
    12: () => ({
      type: 'code-blank',
      title: '同時回傳最大公因數 GCD 與最小公倍數 LCM',
      prompt: '補完函式 gcd_lcm，透過指標參數 *g 與 *l 同時回傳兩正整數的 GCD 與 LCM。',
      mockTitle: '指標回傳 GCD 與 LCM',
      mockPrompt: '補完函式以指標參數同時回傳 x, y 之最大公因數與最小公倍數。',
      code:
`void gcd_lcm(int x, int y, int *g, int *l) {
    int a = x, b = y;
    while (b != 0) {
        int r = a % b;
        a = b; b = r;
    }
    __BLANK_0__ = a;
    __BLANK_1__ = __BLANK_2__;
}`,
      blanks: [
        { accept: ['*g'], width: 8 },
        { accept: ['*l'], width: 8 },
        { accept: ['x*y/a', '(x*y)/a', 'x/a*y', 'y/a*x', 'x*y/(*g)'], width: 16 }
      ],
      hint: '兩數乘積 = GCD × LCM，所以 LCM = x * y / a。',
      solutionHtml: '(1) <code>*g</code>，(2) <code>*l</code>，(3) <code>x * y / a</code>。',
      explain: '輾轉相除法結束時 a 即為 GCD，再利用 x * y / GCD 求得 LCM。'
    }),
    13: () => makeThreeWayCallPuzzle(),
    14: () => makePtrArithPuzzle(),
    15: () => ({
      type: 'output-input',
      title: '指標遞增 (*p++ vs (*p)++) 終極考驗',
      prompt: '已知 int a[4] = {10, 20, 30, 40}; int *p = a; 依序執行下列兩行後，寫出 x、y 與最終 a[1] 的值。',
      mockTitle: '後置遞增與解參考優先權追蹤',
      mockPrompt: '追蹤 *p++ 與 (*p)++ 執行後 x、y 與 a[1] 的數值。',
      code:
`int a[4] = {10, 20, 30, 40};
int *p = a;
int x = *p++;   // 先取 *p，再讓 p 往後移一格
int y = (*p)++; // 先取 *p，再把該格數值 +1`,
      fields: [
        { label: 'x 的值', accept: ['10'], mode: 'num' },
        { label: 'y 的值', accept: ['20'], mode: 'num' },
        { label: '執行完畢後 a[1] 的值', accept: ['21'], mode: 'num' }
      ],
      hint: '*p++ 移動的是指標 p（故下一行 p 指向 a[1]=20）；(*p)++ 增加的是 a[1] 本身的值（後置 ++ 先回傳舊值 20 再加為 21）。',
      solutionHtml: 'x=<code>10</code>（p 移到 a[1]），y=<code>20</code>，且 a[1] 變成 <code>21</code>。',
      explain: '後置 ++ 優先權與 * 同級且由右向左結合，故 *p++ 等於 *(p++)，移動指標而非改值。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pool = [() => makePointerTablePuzzle(true), makeThreeWayCallPuzzle, makePtrArithPuzzle, STATIC_LEVELS[7], STATIC_LEVELS[11], STATIC_LEVELS[15]];
    return pool[(lv - 1) % pool.length]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'ptr_table') return makePointerTablePuzzle(true);
    if (id === 'three_call') return makeThreeWayCallPuzzle();
    if (id === 'ptr_arith_expr') return makePtrArithPuzzle();
    if (id === 'ptr_arith_addr') return STATIC_LEVELS[7]();
    if (id === 'arr_ptr_match') return STATIC_LEVELS[11]();
    return STATIC_LEVELS[15]();
  }

  const TAGS = ['sizeof', '&與*', '追蹤表', 'swap傳址', '三法混合', '多值回傳', '位址算術', '(*a+k)', 'const/NULL', '高階追蹤', '陣列等價', 'GCD/LCM', '傳參強化', '算術強化', '*p++陷阱'];

  window.PointerModule = E.createModule({
    id: 'ptr',
    containerId: 'subject-ptr',
    title: 'Ch8（上）指標追蹤、參數傳遞與指標算術',
    subtitle: '搭配 SVG 記憶體位址與箭頭動畫，一次搞懂指標追蹤表、Call by Value/Address/Reference 與 *(a+i)！',
    storageKey: 'cpp_prog_ptr_v1',
    worldNames: ['世界 1：指標與參數傳遞（Ch8 上）', '世界 2：指標追蹤大師'],
    levelTag: lv => TAGS[(lv - 1) % TAGS.length],
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });
})();
