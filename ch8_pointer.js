// =========================================================================
// 模式 3：Ch8（上）指標追蹤、參數傳遞三法與指標算術（正課純紙筆實戰）
// 完整收錄紙筆題庫圖解原題（Ch8 p.10）、雙指標追蹤（p.13）、三法呼叫（p.30）、
// swap 改錯（p.34）、指標算術位址（p.46）、*p++ 優先權與 6~7 選項複選題
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // 繪製紙筆題庫（Ch8 p.10）直式記憶體配置圖 SVG
  function buildExamMemoryDiagramSvg(cfg) {
    // cfg: { addrA, valA, addrB, valB, addrPtr, ptrTargetAddr }
    return `
      <div class="svg-box">
        <svg viewBox="0 0 430 218" width="410" height="208">
          <defs>
            <marker id="exam-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#dc2626" />
            </marker>
          </defs>
          <text x="195" y="20" text-anchor="middle" font-size="13" font-weight="800" fill="#1e3a8a">記憶體配置圖（由高到低位址）</text>
          <text x="72" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">記憶體位址</text>
          <text x="195" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">存放內容</text>
          <text x="302" y="42" text-anchor="middle" font-size="11.5" font-weight="800" fill="#64748b">變數名稱</text>

          <!-- 變數 a -->
          <text x="72" y="79" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#334155">${E.escHtml(cfg.addrA)}</text>
          <rect x="130" y="54" width="130" height="40" rx="6" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2" />
          <text x="195" y="80" text-anchor="middle" font-family="Consolas,monospace" font-size="17" font-weight="900" fill="#0f172a">${cfg.valA}</text>
          <text x="302" y="80" text-anchor="middle" font-family="Consolas,monospace" font-size="15" font-weight="900" fill="#1d4ed8">a</text>

          <!-- 變數 b -->
          <text x="72" y="131" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#334155">${E.escHtml(cfg.addrB)}</text>
          <rect x="130" y="106" width="130" height="40" rx="6" fill="#fef3c7" stroke="#d97706" stroke-width="2.2" />
          <text x="195" y="132" text-anchor="middle" font-family="Consolas,monospace" font-size="17" font-weight="900" fill="#0f172a">${cfg.valB}</text>
          <text x="302" y="132" text-anchor="middle" font-family="Consolas,monospace" font-size="15" font-weight="900" fill="#b45309">b</text>

          <!-- 指標 ptr -->
          <text x="72" y="183" text-anchor="middle" font-family="Consolas,monospace" font-size="13" font-weight="800" fill="#334155">${E.escHtml(cfg.addrPtr)}</text>
          <rect x="130" y="158" width="130" height="40" rx="6" fill="#fef2f2" stroke="#dc2626" stroke-width="2.2" />
          <text x="195" y="183" text-anchor="middle" font-family="Consolas,monospace" font-size="13.5" font-weight="900" fill="#991b1b">${E.escHtml(cfg.ptrTargetAddr)}</text>
          <text x="302" y="183" text-anchor="middle" font-family="Consolas,monospace" font-size="15" font-weight="900" fill="#dc2626">ptr</text>

          <!-- ptr 指向目標箭頭 -->
          <path d="M 332 178 C 385 178, 385 ${cfg.pointsToA ? '74' : '126'}, 332 ${cfg.pointsToA ? '74' : '126'}" fill="none" stroke="#dc2626" stroke-width="2.4" marker-end="url(#exam-arr)" />
          <text x="392" y="${cfg.pointsToA ? '130' : '156'}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#dc2626">指向</text>
        </svg>
      </div>
    `;
  }

  // 繪製沙盒用雙指標 SVG
  function buildPointerSvg(st) {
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
          <text x="130" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#64748b">位址 ${addrA}</text>
          <rect x="75" y="28" width="110" height="46" rx="8" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2.2" />
          <text x="92" y="56" font-size="13" font-weight="800" fill="#1e3a8a">a</text>
          <text x="142" y="57" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">${st.a}</text>

          <text x="325" y="22" text-anchor="middle" font-size="12" font-weight="800" fill="#64748b">位址 ${addrB}</text>
          <rect x="270" y="28" width="110" height="46" rx="8" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2.2" />
          <text x="287" y="56" font-size="13" font-weight="800" fill="#5b21b6">b</text>
          <text x="337" y="57" text-anchor="middle" font-size="18" font-weight="900" fill="#0f172a">${st.b}</text>

          <rect x="75" y="132" width="130" height="44" rx="8" fill="#ffffff" stroke="#2563eb" stroke-width="2" />
          <text x="86" y="159" font-size="12.5" font-weight="800" fill="#2563eb">ptr1</text>
          <text x="158" y="159" text-anchor="middle" font-size="13" font-weight="800" fill="#0f172a">${p1Text}</text>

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

    const trBox = container.querySelector('[data-sb-body="trace"]');
    const STEPS = [
      { code: 'int a = 8, b = 6, *ptr1 = NULL, *ptr2 = NULL;', a: 8, b: 6, p1Target: null, p2Target: null, note: '初始化 a=8 (0xFF6C)、b=6 (0xFF68)，兩指標皆為 NULL。' },
      { code: 'ptr1 = &a; ptr2 = &b;', a: 8, b: 6, p1Target: 'a', p2Target: 'b', note: 'ptr1 指向 a，ptr2 指向 b。' },
      { code: '*ptr1 = 22; *ptr2 = 28;', a: 22, b: 28, p1Target: 'a', p2Target: 'b', note: '透過解參考修改所指內容 → a=22, b=28。' },
      { code: 'ptr1 = ptr2;', a: 22, b: 28, p1Target: 'b', p2Target: 'b', note: '指標指派：ptr1 改指向 ptr2 所指位址（b 的位址），兩者同指 b！' },
      { code: '*ptr1 = 13;', a: 22, b: 13, p1Target: 'b', p2Target: 'b', note: '因為 ptr1 指向 b，所以 *ptr1 = 13 改到的是 b！' },
      { code: 'ptr1 = &a;', a: 22, b: 13, p1Target: 'a', p2Target: 'b', note: 'ptr1 重新指回 a（值 22）。' },
      { code: '*ptr2 = *ptr1 + 8;', a: 22, b: 30, p1Target: 'a', p2Target: 'b', note: 'b = a + 8 = 22 + 8 = 30，最終 a=22, b=30, *ptr1=22, *ptr2=30！' }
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

    const passBox = container.querySelector('[data-sb-body="pass"]');
    let baseAddr = 1000;
    let ptrType = 'int';
    let offsetK = 3;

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
              位移公式：<code>${baseAddr} + (${offsetK}) × sizeof(${ptrType}) = ${baseAddr} + (${offsetK} × ${sz})</code><br>
              新位址 (ptr + ${offsetK}) = <span class="mono" style="color:#15803d;font-size:16px;">${newAddr}</span>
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
  // 動態題目產生器（Ch8 上經典紙筆題）
  // =========================================================================

  // 紙筆題庫（Ch8 p.10）原題與變體：根據記憶體配置圖寫出 &ptr / *ptr / ptr
  function makeMemoryDiagramPuzzle(useExact) {
    const valA = useExact ? 5 : randInt(4, 15);
    const valB = useExact ? 3 : randInt(2, 12);
    const pointsToA = useExact ? false : (Math.random() < 0.5);
    const addrA = useExact ? '0022FF6C' : '0022FF7C';
    const addrB = useExact ? '0022FF68' : '0022FF78';
    const addrPtr = useExact ? '0022FF64' : '0022FF74';
    const targetName = pointsToA ? 'a' : 'b';
    const targetAddr = pointsToA ? addrA : addrB;
    const targetVal = pointsToA ? valA : valB;

    return {
      type: 'output-input',
      title: useExact ? '紙筆題庫原題：根據記憶體圖寫出執行結果（Ch8 講義 p.10）' : '寫出執行結果：根據記憶體配置圖判讀 &ptr、*ptr 與 ptr',
      prompt: '根據下方記憶體配置圖與程式碼，寫出三次 printf 依序印出的結果（十六進位位址可省略 0x）。',
      mockTitle: '執行結果追蹤：記憶體圖與 &ptr / *ptr / ptr',
      mockPrompt: '依據記憶體配置圖，寫出三次 printf 的輸出結果。',
      visualHtml: buildExamMemoryDiagramSvg({
        addrA, valA, addrB, valB, addrPtr, ptrTargetAddr: targetAddr, pointsToA
      }),
      code:
`int a = ${valA}, b = ${valB}, *ptr;
ptr = &${targetName};
printf("%p\\n", &ptr);
printf("%d\\n", *ptr);
printf("%p\\n", ptr);`,
      fields: [
        { label: '第 1 行輸出：&ptr（ptr 變數自身的位址）', accept: [addrPtr], mode: 'hex', placeholder: '例如 0022FF64' },
        { label: '第 2 行輸出：*ptr（ptr 所指向記憶體的內容）', accept: [String(targetVal)], mode: 'num', placeholder: '整數' },
        { label: '第 3 行輸出：ptr（ptr 變數裡面存放的值）', accept: [targetAddr], mode: 'hex', placeholder: '例如 0022FF68' }
      ],
      hint: '&ptr 是 ptr 自己的位址；ptr 是它肚子裡存的目標位址；*ptr 則是順著箭頭抓出來的整數值！',
      solutionHtml: `第 1 行 (<code>&ptr</code>)：<code>${addrPtr}</code><br>第 2 行 (<code>*ptr</code>)：<code>${targetVal}</code><br>第 3 行 (<code>ptr</code>)：<code>${targetAddr}</code>`,
      explain: '教授紙筆必考基礎圖解：務必分清「指標自己的位址 (&ptr)」、「指標存的目標位址 (ptr)」與「目標的內容 (*ptr)」。'
    };
  }

  // 講義 p.13 原題與變體：雙指標追蹤輸出
  function makeDualPointerTracePuzzle(useExact) {
    const a0 = useExact ? 8 : randInt(3, 9);
    const b0 = useExact ? 6 : randInt(2, 8);
    const v1 = useExact ? 22 : randInt(12, 26);
    const v2 = useExact ? 28 : randInt(15, 30);
    const v3 = useExact ? 13 : randInt(7, 19);
    const addK = useExact ? 8 : randInt(4, 11);
    // Trace: a=v1, b=v2 -> ptr1=ptr2 -> b=v3 -> ptr1=&a -> b = a + addK = v1 + addK
    const finalA = v1;
    const finalB = v1 + addK;

    return {
      type: 'output-input',
      title: useExact ? '寫出執行結果：雙指標 ptr1 / ptr2 追蹤（Ch8 講義 p.13 原題）' : '寫出執行結果：雙指標指向切換追蹤',
      prompt: '逐步追蹤 a、b、ptr1、ptr2 的變化，寫出最後 printf 印出的四個整數。',
      mockTitle: '執行結果追蹤：雙指標指派與解參考',
      mockPrompt: '寫出程式結束前 printf 印出的 a、b、*ptr1、*ptr2 四個數值。',
      code:
`int a = ${a0}, b = ${b0};
int *ptr1 = &a, *ptr2 = &b;
*ptr1 = ${v1};
*ptr2 = ${v2};
ptr1 = ptr2;
*ptr1 = ${v3};
ptr1 = &a;
*ptr2 = *ptr1 + ${addK};
printf("%d %d %d %d\\n", a, b, *ptr1, *ptr2);`,
      fields: [
        { label: '印出的四個整數（a b *ptr1 *ptr2，以空白隔開）', accept: [`${finalA} ${finalB} ${finalA} ${finalB}`], mode: 'output', placeholder: '例如 22 30 22 30' }
      ],
      hint: `ptr1 = ptr2 後兩指標都指著 b，所以 *ptr1 = ${v3} 改的是 b；接著 ptr1 = &a 指回 a(${v1})，最後 *ptr2 = *ptr1 + ${addK} 把 b 改為 ${v1} + ${addK} = ${finalB}。`,
      solutionHtml: `a = <code>${finalA}</code>, b = <code>${finalB}</code>, *ptr1 = <code>${finalA}</code>, *ptr2 = <code>${finalB}</code> → <code>${finalA} ${finalB} ${finalA} ${finalB}</code>`,
      explain: '區分「改指向（ptr1 = ptr2）」與「改內容（*ptr1 = 13）」是解指標追蹤題的唯一鐵律！'
    };
  }

  // 講義 p.30 原題與變體：三種參數傳遞混合追蹤
  function makeThreeCallPuzzle(useExact) {
    const a0 = useExact ? 1 : randInt(1, 5);
    const b0 = useExact ? 2 : randInt(2, 6);
    const c0 = useExact ? 3 : randInt(3, 7);
    const dA = useExact ? 4 : randInt(2, 5);
    const dB = useExact ? 3 : randInt(2, 6);
    const dC = useExact ? 2 : randInt(2, 5);
    const retAdd = useExact ? 4 : randInt(1, 5);

    const outA = a0;
    const outB = b0 + dB;
    const outC = c0 + dC;
    const outD = (a0 + dA) + retAdd;

    return {
      type: 'output-input',
      title: useExact ? '寫出執行結果：傳值、傳址與傳參考混合（Ch8 講義 p.30 原題）' : '寫出執行結果：三種參數傳遞方式追蹤',
      prompt: '觀察 fun(int a, int *b, int &c) 三個參數的傳遞方式，寫出 main 印出的 a、b、c、d 四個整數。',
      mockTitle: '執行結果追蹤：傳值 / 傳址 / 傳參考',
      mockPrompt: '寫出 main() 執行後印出的 a、b、c、d 四個數值。',
      code:
`int fun(int a, int *b, int &c) {
    a += ${dA};
    *b += ${dB};
    c = c + ${dC};
    return a + ${retAdd};
}
int main() {
    int a = ${a0}, b = ${b0}, c = ${c0}, d;
    d = fun(a, &b, c);
    printf("%d %d %d %d\\n", a, b, c, d);
    return 0;
}`,
      fields: [
        { label: 'a b c d 依序輸出（以空白隔開）', accept: [`${outA} ${outB} ${outC} ${outD}`], mode: 'output', placeholder: '例如 1 5 5 9' }
      ],
      hint: `a 為傳值（main 內保持 ${outA}，但函式內複本變 ${a0 + dA}，回傳 ${outD}）；*b 傳址改為 ${outB}；&c 傳參考改為 ${outC}。`,
      solutionHtml: `<code>a=${outA}, b=${outB}, c=${outC}, d=${outD}</code>（輸出：<code>${outA} ${outB} ${outC} ${outD}</code>）`,
      explain: '傳值不改外部變數但會影響 return 計算；傳址 (*b) 與 C++ 傳參考 (&c) 都會直接修改 main 中的原變數。'
    };
  }

  // 講義 p.46 原題與變體：指標算術 += / -= / ++ 與十六進位位址追蹤
  function makePtrArithAddrPuzzle(useExact) {
    const arr = useExact ? [1, 2, 3, 4, 5] : [10, 20, 30, 40, 50];
    const baseHex = useExact ? 0x0022FF40 : 0x0022FF20;
    const step1 = useExact ? 3 : 4;
    const step2 = useExact ? 2 : 3;
    // ptr = a; ptr += step1; -> idx1 = step1
    // ptr -= step2; ptr++; -> idx2 = step1 - step2 + 1
    const idx1 = step1;
    const idx2 = step1 - step2 + 1;
    const hex1 = (baseHex + idx1 * 4).toString(16).toUpperCase().padStart(8, '0');
    const hex2 = (baseHex + idx2 * 4).toString(16).toUpperCase().padStart(8, '0');
    const baseStr = baseHex.toString(16).toUpperCase().padStart(8, '0');

    return {
      type: 'output-input',
      title: useExact ? '寫出執行結果：指標位移算術與位址變化（Ch8 講義 p.46 原題）' : '寫出執行結果：指標算術位移與位址計算',
      prompt: `假設 sizeof(int) = 4 且陣列起始位址 a = ${baseStr}，追蹤 ptr 移動後印出的數值與十六進位位址。`,
      mockTitle: '執行結果追蹤：指標算術與十六進位位址',
      mockPrompt: `假設 sizeof(int) = 4、起始位址 a = ${baseStr}，寫出兩次 printf 的數值與位址。`,
      code:
`int a[5] = {${arr.join(', ')}}; // 設 &a[0] = ${baseStr}, sizeof(int) = 4
int *ptr = a;
ptr += ${step1};
printf("%d %p\\n", *ptr, ptr);
ptr -= ${step2};
ptr++;
printf("%d %p\\n", *ptr, ptr);`,
      fields: [
        { label: '第 1 次 printf 的 *ptr', accept: [String(arr[idx1])], mode: 'num', placeholder: '整數' },
        { label: '第 1 次 printf 的 ptr 位址（十六進位）', accept: [hex1], mode: 'hex', placeholder: '例如 0022FF4C' },
        { label: '第 2 次 printf 的 *ptr', accept: [String(arr[idx2])], mode: 'num', placeholder: '整數' },
        { label: '第 2 次 printf 的 ptr 位址（十六進位）', accept: [hex2], mode: 'hex', placeholder: '例如 0022FF48' }
      ],
      hint: `int 指標每加 1，位址加 4 bytes！ptr += ${step1} 指向 a[${idx1}]（位址 + ${idx1 * 4}）；之後 -= ${step2} 再 ++ 指向 a[${idx2}]（位址 + ${idx2 * 4}）。`,
      solutionHtml: `第 1 次：<code>${arr[idx1]}</code>、<code>${hex1}</code><br>第 2 次：<code>${arr[idx2]}</code>、<code>${hex2}</code>`,
      explain: '指標算術以所指資料型別大小為單位移動：int* 每步 ±4 bytes，double* 每步 ±8 bytes，char* 每步 ±1 byte。'
    };
  }

  // 講義 p.50 變體：*a + a[4] 與 *(a+2) vs (*a+3)
  function makeArrayPtrExprPuzzle(useExact) {
    const start = useExact ? 3 : randInt(2, 6);
    const step = useExact ? 2 : randInt(2, 4);
    const a = [0, 1, 2, 3, 4].map(i => i * step + start);
    const f1 = a[0] + a[4];
    const f2 = a[0] + a[1] + a[2] + (a[0] + 3);
    return {
      type: 'output-input',
      title: '寫出執行結果：*(a + k) 與 (*a + k) 括號陷阱（Ch8 講義 p.50 進階版）',
      prompt: '仔細分辨 *(a + 2) 與 (*a + 3) 的差別，寫出兩行 printf 的輸出結果。',
      mockTitle: '執行結果追蹤：*(a + k) vs (*a + k)',
      mockPrompt: '寫出程式執行後的兩行輸出整數。',
      code:
`int a[5], i, f;
for (i = 0; i <= 4; i++) {
    a[i] = i * ${step} + ${start};
}
f = *a + a[4];
printf("%d\\n", f);
f = *a + a[1] + *(a + 2) + (*a + 3);
printf("%d\\n", f);`,
      fields: [
        { label: '第 1 行輸出（*a + a[4]）', accept: [String(f1)], mode: 'num', placeholder: '整數' },
        { label: '第 2 行輸出（*a + a[1] + *(a + 2) + (*a + 3)）', accept: [String(f2)], mode: 'num', placeholder: '整數' }
      ],
      hint: `陣列內容為 {${a.join(', ')}}；特別小心最後一項 (*a + 3) 是 a[0] + 3 = ${a[0] + 3}，不是 a[3] (${a[3]})！`,
      solutionHtml: `a = {${a.join(', ')}}<br>第 1 行：${a[0]} + ${a[4]} = <code>${f1}</code><br>第 2 行：${a[0]} + ${a[1]} + ${a[2]} + (${a[0]}+3) = <code>${f2}</code>`,
      explain: '*(a + k) 是先移位址再取值（即 a[k]）；(*a + k) 是先取出 a[0] 再加上整數 k！'
    };
  }

  // =========================================================================
  // 靜態精選關卡（Ch8 上紙筆必考 15 關）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => makeMemoryDiagramPuzzle(true),

    2: () => makeDualPointerTracePuzzle(true),

    3: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: '指標基礎觀念、sizeof 與宣告陷阱（7 選複選題）',
      prompt: '關於 C/C++ 指標的宣告、記憶體大小與基本操作，下列哪些敘述是「正確」的？（複選）',
      mockTitle: '複選題：指標宣告、sizeof 與基礎觀念',
      mockPrompt: '請勾選所有正確的指標觀念敘述（全對給分）。',
      options: [
        '在同一台 64 位元電腦上，sizeof(int *)、sizeof(char *) 與 sizeof(double *) 完全相等（皆為 8 bytes）',
        '若宣告 int *pi; double *pd; 則 sizeof(*pi) 與 sizeof(*pd) 通常不相等（分別為 4 與 8 bytes）',
        '宣告 int *p1, p2; 時，p1 是 int 指標，但 p2 只是普通的 int 變數而非指標',
        '若 int a = 10; 則 *(&a) 的值等於 10',
        '宣告 int *p; 未初始化指向任何合法變數前，可直接寫 *p = 5; 存值',
        '對值為 NULL 的指標執行解參考 *p 會導致執行時期錯誤（程式崩潰）',
        '標準 C 語言同時支援傳值、傳址與傳參考（int &x）三種參數傳遞方式'
      ],
      answers: [0, 1, 2, 3, 5],
      hint: '檢查兩項錯誤：(E) 未初始化的野指標不可直接寫入 *p；(G) 傳參考 int &x 是 C++ 專屬語法，標準 C 不支援！',
      solutionHtml: '正確答案：<strong>A、B、C、D、F</strong>。<br>E 錯（野指標未定義行為）；G 錯（傳參考為 C++ 語法）。',
      explain: '指標變數本身大小取決於系統位址匯流排（32-bit=4B / 64-bit=8B），與所指型別無關；且 * 只結合緊鄰的一個變數名稱。'
    }),

    4: () => makeThreeCallPuzzle(true),

    5: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：swap(int x, int y) 排序無效（Ch8 講義 p.34 原題）',
      prompt: '下方程式試圖排序陣列 A[0..n-1]，但執行後陣列順序完全沒有改變！請回答排序目的，並以標準 C 語言傳址呼叫修正第 1 行與第 10 行。',
      mockTitle: '找錯與改錯：swap 函式傳值失效（Ch8 p.34）',
      mockPrompt: '寫出程式原本目的，並以標準 C 指標傳址修正第 1 行與第 10 行。',
      code:
`void swap(int x, int y) {
    int temp = x;
    x = y;
    y = temp;
}
void sortArr(int A[], int n) {
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (A[i] < A[j])
                swap(A[i], A[j]);
}`,
      fields: [
        { label: '(1) 此程式原本的排序目的是「由大到小」還是「由小到大」？', accept: ['由大到小', '遞減', '大到小', 'descending'], mode: 'output', placeholder: '由大到小 / 由小到大' },
        { label: '(2) 將第 1 行改為標準 C 傳址呼叫的函式標頭（含參數 *x, *y）', accept: ['void swap(int *x, int *y) {', 'void swap(int *x, int *y)'], mode: 'code', placeholder: 'void swap(...)' },
        { label: '(3) 將第 10 行呼叫敘述修正為傳入位址', accept: ['swap(&A[i], &A[j]);', 'swap(&A[i], &A[j])', 'swap(A + i, A + j);', 'swap(A + i, A + j)'], mode: 'code', placeholder: 'swap(...);' }
      ],
      hint: 'i < j 時 A[i] < A[j] 交換是「由大到小」；原本傳值只交換複本，須改為 void swap(int *x, int *y)（函式內改用 *x, *y）且呼叫 swap(&A[i], &A[j])！',
      solutionHtml: '(1) <code>由大到小</code><br>(2) <code>void swap(int *x, int *y)</code>（內部同步改為 <code>temp = *x; *x = *y; *y = temp;</code>）<br>(3) <code>swap(&A[i], &A[j]);</code>',
      explain: 'Ch8 p.34 教授上課親自強調的紙筆改錯題！若用 C++ 也可將第 1 行改為 void swap(int &x, int &y)。'
    }),

    6: () => ({
      type: 'code-blank',
      title: '程式填空：透過指標參數一次回傳多個值（Ch8 講義 p.51）',
      prompt: '函式只能 return 一個值，但可利用指標參數同時傳回兩正整數的商與餘數。請補完函式定義與呼叫。',
      code:
`void divMod(int a, int b, int *q, int *r) {
    __BLANK_0__ = a / b;
    __BLANK_1__ = a % b;
}
int main() {
    int quot, rem;
    divMod(17, 5, __BLANK_2__, __BLANK_3__);
    printf("商=%d, 餘=%d\\n", quot, rem);
    return 0;
}`,
      tokens: ['*q', '*r', '&quot', '&rem', 'q', 'r', 'quot', 'rem'],
      blanks: [
        { accept: ['*q'], width: 8 },
        { accept: ['*r'], width: 8 },
        { accept: ['&quot'], width: 10 },
        { accept: ['&rem'], width: 10 }
      ],
      hint: '函式內必須用 *q 與 *r 寫入呼叫端的變數；呼叫端則必須傳入 &quot 與 &rem 的位址！',
      solutionHtml: '(1) <code>*q</code>，(2) <code>*r</code>，(3) <code>&quot</code>，(4) <code>&rem</code>。',
      explain: '這也是 scanf("%d", &x) 需要加 & 的根本原因：讓函式把結果寫回主程式變數。'
    }),

    7: () => makePtrArithAddrPuzzle(true),

    8: () => makeArrayPtrExprPuzzle(true),

    9: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「合法且結果等於 a[3] (值為 40)」的表示式',
      title: '陣列與指標等價表示法＆常數指標陷阱（7 選複選題）',
      prompt: '已知 int a[5] = {10, 20, 30, 40, 50}, *p = a; 下列哪些表示式「合法編譯，且計算結果等於整數 40 (即 a[3])」？（複選）',
      mockTitle: '複選題：陣列與指標等價表示法',
      mockPrompt: '已知 int a[5] = {10, 20, 30, 40, 50}, *p = a; 勾選所有合法且值為 40 的表示式。',
      options: [
        '*(a + 3)',
        '*(p + 3)',
        'p[3]',
        '(*p + 3)',
        'a + 3',
        '*(a++)',
        '*(&a[3])'
      ],
      answers: [0, 1, 2, 6],
      hint: '仔細分辨每項：(*p + 3) 是 10+3=13；a + 3 是位址 &a[3] 而非數值；a 是常數指標不能寫 a++！',
      solutionHtml: '正確答案：<strong>A、B、C、G</strong>。<br>D 值為 13；E 為位址 &a[3]；F 編譯錯誤（陣列名稱不可自增 a++）。',
      explain: 'Ch8 p.41–45 重點：存取陣列元素 a[i] 等價於 *(a+i)、p[i]、*(p+i) 與 *(&a[i])，但絕不可移動陣列名稱 a 本身！'
    }),

    10: () => ({
      type: 'code-blank',
      title: '程式填空：純指標移動實作字串長度與複製（Ch8 講義 p.44 & p.48）',
      prompt: '不使用陣列索引 [i]，純粹移動指標 p、s1、s2 來計算字串長度與複製字串。',
      code:
`int myLen(const char *p) {
    int len = 0;
    while (__BLANK_0__ != '\\0') {
        len++;
        __BLANK_1__;
    }
    return len;
}
void myCopy(char *s1, const char *s2) {
    while (*s2 != '\\0') {
        __BLANK_2__ = *s2;
        s1++;
        s2++;
    }
    __BLANK_3__ = '\\0';
}`,
      tokens: ['*p', 'p++', '*s1', 'p', 's1', '*p++'],
      blanks: [
        { accept: ['*p'], width: 8 },
        { accept: ['p++', '++p', 'p=p+1', 'p+=1'], width: 10 },
        { accept: ['*s1'], width: 8 },
        { accept: ['*s1'], width: 8 }
      ],
      hint: '檢查指標指向的字元用 *p，往後移一格用 p++；複製結束時千萬別忘了補上字串結束字元 *s1 = \'\\0\'！',
      solutionHtml: '(1) <code>*p</code>，(2) <code>p++</code>，(3) <code>*s1</code>，(4) <code>*s1</code>。',
      explain: '自寫字串複製函式最常漏掉最後一行的 *s1 = \'\\0\'，漏寫會導致印出後續記憶體垃圾值。'
    }),

    11: () => ({
      type: 'output-input',
      title: '寫出執行結果：*p++、(*p)++ 與 *++p 運算子優先權大考驗',
      prompt: '請仔細追蹤以下每行指標後置/前置遞增的優先權，寫出兩行 printf 的精確輸出結果。',
      mockTitle: '執行結果追蹤：*p++、(*p)++ 與 *++p',
      mockPrompt: '追蹤指標運算子優先權，寫出兩行 printf 的輸出結果。',
      code:
`int a[4] = {10, 20, 30, 40};
int *p = a;
int x = *p++;
int y = (*p)++;
int z = *++p;
printf("%d %d %d\\n", x, y, z);
printf("%d %d %d %d\\n", a[0], a[1], a[2], a[3]);`,
      fields: [
        { label: '第 1 行輸出（x y z，以空白隔開）', accept: ['10 20 30'], mode: 'output', placeholder: '3 個整數' },
        { label: '第 2 行輸出（a[0] a[1] a[2] a[3]，以空白隔開）', accept: ['10 21 30 40'], mode: 'output', placeholder: '4 個整數' }
      ],
      hint: '*p++ 等價 *(p++)（先取 a[0]=10 再移指標到 a[1]）；(*p)++ 把 a[1] 先取出 20 給 y 再將 a[1] 變 21（指標不動）；*++p 先移指標到 a[2] 再取 30！',
      solutionHtml: '第 1 行：<code>10 20 30</code><br>第 2 行：<code>10 21 30 40</code>',
      explain: '後置 ++ 優先權高於 *，故 *p++ 移動指標；加上括號 (*p)++ 才會先取值再將所指元素值加 1！'
    }),

    12: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「合法可編譯」的敘述',
      title: 'const 指標的唯讀規則（6 選複選題，Ch8 講義 p.68–70）',
      prompt: '已知 int a = 5, b = 9; const int *p1 = &a; int * const p2 = &a; 下列哪些敘述「可以合法編譯」？（複選）',
      mockTitle: '複選題：const int *p 與 int * const p',
      mockPrompt: '已知 const int *p1 = &a; int * const p2 = &a; 勾選所有合法可編譯的敘述。',
      options: [
        'p1 = &b;（讓 p1 改指向 b）',
        '*p1 = 10;（透過 p1 修改所指內容）',
        '*p2 = 10;（透過 p2 修改所指內容）',
        'p2 = &b;（讓 p2 改指向 b）',
        'int sum = *p1 + *p2;（同時讀取兩指標所指之值）',
        'int * const p3;（宣告常數指標但不給初值）'
      ],
      answers: [0, 2, 4],
      hint: '由右往左讀：const int *p1 是「所指的 int 為常數（不能改 *p1，但可改 p1）」；int * const p2 是「指標 p2 本身為常數（不能改 p2，可改 *p2，且宣告時必給初值）」。',
      solutionHtml: '正確答案：<strong>A、C、E</strong>。<br>B 錯（*p1 唯讀）；D 錯（p2 位址鎖定）；F 錯（const 指標宣告時必須初始化）。',
      explain: '記憶口訣：const 在 * 左邊鎖資料（不能改 *p）；const 在 * 右邊鎖指標（不能改 p）。'
    }),

    13: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：野指標寫入與陣列名稱自增錯誤',
      prompt: '下方程式碼共有 2 處嚴重錯誤（1 處存取未初始化指標、1 處修改常數指標編譯錯誤）。請指出行號並寫出修正。',
      code:
`int a[4] = {2, 4, 6, 8};
int *p;
*p = 10;
for (int i = 0; i < 4; i++) {
    printf("%d ", *a);
    a++;
}`,
      fields: [
        { label: '(1) 存取未初始化野指標（可能當機）的行號', accept: ['3'], mode: 'num', placeholder: '行號' },
        { label: '(2) 違反「陣列名稱為常數指標」導致編譯錯誤的行號', accept: ['6'], mode: 'num', placeholder: '行號' },
        { label: '(3) 若先設 p = a; 並改印 *p，則第 6 行應修正為何？', accept: ['p++;', 'p++', '++p;', '++p', 'p = p + 1;', 'p += 1;'], mode: 'code', placeholder: '例如 p++;' }
      ],
      hint: '第 2 行 p 未指向任何變數，第 3 行 *p = 10 屬非法寫入；第 6 行 a 是陣列常數指標，不可執行 a++。',
      solutionHtml: '(1) 第 <code>3</code> 行；(2) 第 <code>6</code> 行；(3) <code>p++;</code>',
      explain: '指標變數 p 可以移動 (p++)，但陣列名稱 a 的位址在配置後固定不變，絕不可執行 a++ 或 a = ...。'
    }),

    14: () => makeThreeCallPuzzle(false),

    15: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: 'Ch8（上）指標綜合觀念大總檢（7 選複選題）',
      prompt: '關於指標算術、記憶體位址與參數傳遞，下列哪些敘述「正確」？（複選）',
      options: [
        '若 double *pd 指向位址 2000（sizeof(double)=8），則 pd + 3 的位址為 2024',
        '若 char *pc 指向位址 2000（sizeof(char)=1），則 pc + 3 的位址為 2003',
        '已知 int a[5], *p = a; 則 p = &a[0]; 與 p = a; 效果完全相同',
        '呼叫 f(&x) 時，函式參數可用 int *p 接收，並透過 *p 修改主程式的 x',
        '若 int x = 7, *p = &x; 則 &p 與 p 印出的位址相同',
        '對任意合法整數變數 x，執行 *(&x) 等價於 x 本身',
        '宣告 const int * const p = &x; 後，既不能改 p 的指向，也不能改 *p 的值'
      ],
      answers: [0, 1, 2, 3, 5, 6],
      hint: '逐項檢驗：只有 (E) 錯誤——&p 是指標變數 p 自己的位址，p 則是存放 x 的位址 (&x)，兩者不同！',
      solutionHtml: '正確答案：<strong>A、B、C、D、F、G</strong>（僅 E 錯誤，&p ≠ p）。',
      explain: '完整貫通 Ch8 上半核心：指標位移乘以 sizeof(*p)、&p vs p vs *p、傳址與雙 const 規則。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pick = lv % 5;
    if (pick === 0) return makeMemoryDiagramPuzzle(false);
    if (pick === 1) return makeDualPointerTracePuzzle(false);
    if (pick === 2) return makeThreeCallPuzzle(false);
    if (pick === 3) return makePtrArithAddrPuzzle(false);
    return makeArrayPtrExprPuzzle(false);
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'mem_diagram') return makeMemoryDiagramPuzzle(false);
    if (id === 'dual_ptr') return makeDualPointerTracePuzzle(false);
    if (id === 'ptr_concepts_multi') return STATIC_LEVELS[3]();
    if (id === 'three_call') return makeThreeCallPuzzle(false);
    if (id === 'swap_debug') return STATIC_LEVELS[5]();
    if (id === 'ptr_arith_addr') return makePtrArithAddrPuzzle(false);
    if (id === 'ptr_arith_expr') return makeArrayPtrExprPuzzle(false);
    if (id === 'arr_ptr_multi') return STATIC_LEVELS[9]();
    if (id === 'post_inc') return STATIC_LEVELS[11]();
    if (id === 'const_multi') return STATIC_LEVELS[12]();
    return makeDualPointerTracePuzzle(false);
  }

  function levelTag(lv) {
    const tags = {
      1: '題庫原題', 2: '雙指標', 3: '7選複選', 4: '三法傳遞', 5: 'swap改錯',
      6: '多值回傳', 7: '位址算術', 8: '括號陷阱', 9: '7選複選', 10: '指標填空',
      11: '*p++追蹤', 12: '6選複選', 13: '找錯改錯', 14: '三法變體', 15: '7選複選'
    };
    return tags[lv] || '紙筆綜合';
  }

  const mod = E.createModule({
    id: 'ptr',
    containerId: 'subject-ptr',
    title: 'Ch8（上）指標追蹤、參數傳遞與算術（正課純紙筆）',
    subtitle: '收錄紙筆題庫記憶體圖原題、雙指標追蹤、swap 改錯、*p++ 優先權與 6～7 選項複選題',
    storageKey: 'cpp_prog_ptr_v1',
    worldNames: [
      '世界 1：Ch8（上）指標與參數傳遞紙筆精選（15 關）',
      '世界 2：Ch8（上）無限變體實戰演練'
    ],
    levelTag,
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });

  window.PointerModule = mod;
})();
