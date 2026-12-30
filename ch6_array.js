// =========================================================================
// 模式 1：Ch6 數字陣列、矩陣乘法、二分搜尋與無向圖相鄰矩陣
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  // 繪製無向圖 SVG（4 頂點或 5 頂點）
  function buildGraphSvg(nodes, matrix) {
    const n = nodes.length;
    const coords = n === 4
      ? [{ x: 110, y: 45 }, { x: 290, y: 45 }, { x: 290, y: 155 }, { x: 110, y: 155 }]
      : [{ x: 200, y: 32 }, { x: 325, y: 82 }, { x: 280, y: 172 }, { x: 120, y: 172 }, { x: 75, y: 82 }];
    let lines = '';
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (matrix[i][j]) {
          lines += `<line x1="${coords[i].x}" y1="${coords[i].y}" x2="${coords[j].x}" y2="${coords[j].y}" stroke="#2563eb" stroke-width="3" />`;
        }
      }
    }
    let circles = '';
    for (let i = 0; i < n; i++) {
      circles += `
        <g>
          <circle cx="${coords[i].x}" cy="${coords[i].y}" r="20" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.5" />
          <text x="${coords[i].x}" y="${coords[i].y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#0f172a">${E.escHtml(nodes[i])}</text>
        </g>`;
    }
    return `<div class="svg-box"><svg viewBox="0 0 400 205" width="380" height="195">${lines}${circles}</svg></div>`;
  }

  // =========================================================================
  // 自由互動沙盒：二分搜尋動畫 / 矩陣相乘 / 無向圖相鄰矩陣
  // =========================================================================
  function buildSandbox(container) {
    container.innerHTML = `
      <div class="sub-tabs" style="padding-top:0;border-top:none;">
        <button type="button" class="sub-tab-btn active" data-sb="bsearch">🔍 二分搜尋步進動畫</button>
        <button type="button" class="sub-tab-btn" data-sb="matmul">🧮 矩陣相乘 A×B 視覺化</button>
        <button type="button" class="sub-tab-btn" data-sb="graph">🕸️ 無向圖 ↔ 相鄰矩陣</button>
      </div>
      <div data-sb-body="bsearch"></div>
      <div data-sb-body="matmul" class="hidden"></div>
      <div data-sb-body="graph" class="hidden"></div>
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

    // --- Tab 3: 無向圖 ↔ 相鄰矩陣互動器 ---
    const grBox = container.querySelector('[data-sb-body="graph"]');
    const grNodes = ['A', 'B', 'C', 'D'];
    let grMat = [
      [0, 1, 0, 1],
      [1, 0, 1, 1],
      [0, 1, 0, 0],
      [1, 1, 0, 0]
    ];

    function renderGR() {
      const degs = grMat.map(row => row.reduce((a, b) => a + b, 0));
      const maxDeg = Math.max(...degs);
      const bestNodes = grNodes.filter((_, i) => degs[i] === maxDeg).join(', ');
      grBox.innerHTML = `
        <div class="sandbox-panel">
          <h3>無向圖相鄰矩陣（點擊非對角線格子自動對稱切換 0/1）</h3>
          <div class="sandbox-grid" style="align-items:center;">
            ${buildGraphSvg(grNodes, grMat)}
            <div class="table-scroll">
              <table class="grid-table">
                <thead><tr><th>頂點</th>${grNodes.map(n => `<th>${n}</th>`).join('')}<th>分支度</th></tr></thead>
                <tbody>
                  ${grNodes.map((n, i) => `
                    <tr>
                      <td class="row-head">${n}</td>
                      ${grNodes.map((_, j) => `<td><button type="button" class="adj-toggle-btn ${grMat[i][j] ? 'is-one' : ''}" data-gr="${i},${j}" ${i === j ? 'disabled' : ''}>${grMat[i][j]}</button></td>`).join('')}
                      <td class="mono" style="font-weight:800;color:#1d4ed8;">${degs[i]}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              <div style="margin-top:8px;font-size:12.5px;font-weight:700;color:#334155;">
                認識最多人的頂點（最大列和）：<strong style="color:#15803d;">${bestNodes}</strong>（分支度 = ${maxDeg}）
              </div>
            </div>
          </div>
        </div>
      `;
      grBox.querySelectorAll('[data-gr]').forEach(btn => {
        btn.addEventListener('click', () => {
          const [i, j] = btn.dataset.gr.split(',').map(Number);
          if (i === j) return;
          const v = grMat[i][j] ? 0 : 1;
          grMat[i][j] = v;
          grMat[j][i] = v;
          renderGR();
        });
      });
    }
    renderGR();
  }

  // =========================================================================
  // 關卡題庫產生器（涵蓋 Ch6 所有必考重點 + 動態數值化）
  // =========================================================================
  function makeMatMulPuzzle(isHard) {
    const A = [0, 1].map(() => [0, 1, 2].map(() => randInt(isHard ? -3 : 0, isHard ? 5 : 4)));
    const B = [0, 1, 2].map(() => [0, 1].map(() => randInt(isHard ? -3 : 0, isHard ? 5 : 4)));
    const C = [0, 1].map(i => [0, 1].map(j => A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j]));
    const vis = `
      <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:18px;">
        <div>
          <div style="text-align:center;font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:4px;">矩陣 A (2×3)</div>
          <table class="grid-table"><tbody>
            ${A.map(r => `<tr>${r.map(v => `<td class="mono">${v}</td>`).join('')}</tr>`).join('')}
          </tbody></table>
        </div>
        <div style="font-size:18px;font-weight:900;">×</div>
        <div>
          <div style="text-align:center;font-size:12px;font-weight:800;color:#6d28d9;margin-bottom:4px;">矩陣 B (3×2)</div>
          <table class="grid-table"><tbody>
            ${B.map(r => `<tr>${r.map(v => `<td class="mono">${v}</td>`).join('')}</tr>`).join('')}
          </tbody></table>
        </div>
      </div>
    `;
    return {
      type: 'table-fill',
      title: '矩陣相乘 C = A × B 計算',
      prompt: '已知矩陣 A (2×3) 與 B (3×2) 如下，請計算乘積矩陣 C (2×2) 的四個元素值。',
      mockTitle: '二維矩陣乘積運算',
      mockPrompt: '依據下方矩陣 A 與矩陣 B，計算矩陣乘積 C = A × B 的各元素值。',
      visualHtml: vis,
      firstColHead: true,
      headers: ['列 \\ 行', 'j = 0', 'j = 1'],
      rows: [
        ['i = 0', { blank: true, accept: [String(C[0][0])], mode: 'num' }, { blank: true, accept: [String(C[0][1])], mode: 'num' }],
        ['i = 1', { blank: true, accept: [String(C[1][0])], mode: 'num' }, { blank: true, accept: [String(C[1][1])], mode: 'num' }]
      ],
      hint: 'C[i][j] = A[i][0]*B[0][j] + A[i][1]*B[1][j] + A[i][2]*B[2][j]。',
      solutionHtml: `C[0][0]=${C[0][0]}, C[0][1]=${C[0][1]}, C[1][0]=${C[1][0]}, C[1][1]=${C[1][1]}`,
      explain: '矩陣相乘 A[p][q] × B[q][r] 結果為 C[p][r]，每一格為 A 第 i 列與 B 第 j 行的內積。'
    };
  }

  function makeAdjMatrixPuzzle(nodeCount) {
    const nodes = nodeCount === 5 ? ['0', '1', '2', '3', '4'] : ['A', 'B', 'C', 'D'];
    const n = nodes.length;
    const mat = Array.from({ length: n }, () => Array(n).fill(0));
    let edgeCount = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (Math.random() < 0.55) {
          mat[i][j] = mat[j][i] = 1;
          edgeCount++;
        }
      }
    }
    if (edgeCount < 3) { mat[0][1] = mat[1][0] = 1; mat[1][2] = mat[2][1] = 1; mat[0][n - 1] = mat[n - 1][0] = 1; }
    return {
      type: 'adj-matrix',
      title: `無向圖相鄰矩陣與分支度（${n} 頂點）`,
      prompt: '觀察下方無向圖，將相鄰矩陣點擊還原（有邊為 1、無邊為 0），並填入各頂點的分支度 (degree)。',
      mockTitle: `無向圖相鄰矩陣建構（${n} 頂點）`,
      mockPrompt: '依據下圖建立對應的相鄰矩陣並計算每個頂點的分支度。',
      visualHtml: buildGraphSvg(nodes, mat),
      nodes,
      matrix: mat,
      askDegree: true,
      hint: '無向圖相鄰矩陣必為對稱矩陣（A[i][j] == A[j][i]），對角線為 0；頂點分支度等於該列的 1 的總數。',
      solutionHtml: nodes.map((nd, i) => `頂點 ${nd}: [${mat[i].join(', ')}] (deg=${mat[i].reduce((a, b) => a + b, 0)})`).join('<br>'),
      explain: '無向圖相鄰矩陣對稱，且每列總和即為該頂點的分支度（degree）。'
    };
  }

  function makeBinarySearchTracePuzzle() {
    const arr = [4, 11, 18, 25, 33, 47, 52, 64, 79];
    const targetIdx = [1, 3, 6, 7][randInt(0, 3)];
    const key = arr[targetIdx];
    const steps = [];
    let l = 0, r = arr.length - 1;
    while (l <= r) {
      const m = Math.floor((l + r) / 2);
      steps.push({ l, r, m, val: arr[m] });
      if (arr[m] === key) break;
      if (arr[m] < key) l = m + 1;
      else r = m - 1;
    }
    const vis = `<div class="array-row">${arr.map((v, i) => `<div class="arr-cell"><span class="arr-idx">a[${i}]</span><span class="arr-val">${v}</span></div>`).join('')}</div>`;
    return {
      type: 'table-fill',
      title: `二分搜尋法追蹤（尋找 key = ${key}）`,
      prompt: `在上方已排序陣列 a[0..8] 中使用二分搜尋（mid = (left + right) / 2 無條件捨去）搜尋 key = ${key}，請依序填寫每次比較的 left、right 與 mid。`,
      mockTitle: `二分搜尋演算法追蹤（key = ${key}）`,
      mockPrompt: `陣列 a[0..8] 如上所示，以整數除法 mid = (left + right) / 2 追蹤搜尋 key = ${key} 的每回合狀態。`,
      visualHtml: vis,
      firstColHead: true,
      headers: ['回合', 'left', 'right', 'mid', 'a[mid]'],
      rows: steps.map((st, idx) => [
        `第 ${idx + 1} 次`,
        { blank: true, accept: [String(st.l)], mode: 'num' },
        { blank: true, accept: [String(st.r)], mode: 'num' },
        { blank: true, accept: [String(st.m)], mode: 'num' },
        { blank: true, accept: [String(st.val)], mode: 'num' }
      ]),
      hint: '初始 left=0, right=8；若 a[mid] < key 則 left = mid+1，若 a[mid] > key 則 right = mid-1。',
      solutionHtml: steps.map((st, i) => `第 ${i + 1} 次：left=${st.l}, right=${st.r}, mid=${st.m}, a[mid]=${st.val}`).join('<br>'),
      explain: '二分搜尋每次將搜尋區間砍半，故 n 筆資料最多只需 ⌊log₂n⌋ + 1 次比較。'
    };
  }

  function makePassByAddressTrace() {
    const base = randInt(1, 4);
    const a = [base, base + 1, base + 2, base + 3, base + 4];
    const mult = randInt(2, 3);
    const afterA = a.map(x => x * mult);
    const code =
`void modifyArray(int b[], int size) {
    for (int j = 0; j < size; j++)
        b[j] *= ${mult};
}
void modifyElement(int e) {
    e *= 5;
}
int main() {
    int a[5] = {${a.join(', ')}};
    modifyArray(a, 5);
    modifyElement(a[3]);
    printf("%d %d %d\\n", a[0], a[3], a[4]);
}`;
    return {
      type: 'output-input',
      title: '陣列傳位址 vs 單一元素傳值追蹤',
      prompt: '追蹤下方 C 程式的函式呼叫，填寫最後 printf 輸出的三個整數（以空白隔開）。',
      mockTitle: '陣列參數傳遞執行結果追蹤',
      mockPrompt: '寫出下方程式最後 printf 輸出的三個數字（空白隔開）。',
      code,
      fields: [{ label: '程式輸出（例：2 8 10）', accept: [`${afterA[0]} ${afterA[3]} ${afterA[4]}`], mode: 'output' }],
      hint: '傳入整個陣列名稱 a 是傳位址（會修改原陣列）；但傳入單一元素 a[3] 是傳值（不影響原陣列）！',
      solutionHtml: `輸出為 <code>${afterA[0]} ${afterA[3]} ${afterA[4]}</code>（modifyElement 收到的是 a[3] 的複本，所以 a[3] 仍維持 ${afterA[3]}）。`,
      explain: '陣列名稱代表起始位址，傳給函式會直接改到原陣列；單一陣列元素 a[3] 則屬於一般 int 傳值呼叫。'
    };
  }

  const STATIC_LEVELS = {
    1: () => ({
      type: 'choice',
      title: '陣列初始值補 0 陷阱',
      prompt: '宣告 int a[6] = {1}; 之後，陣列元素 a[0] 到 a[5] 的內容分別為何？',
      options: [
        '1, 0, 0, 0, 0, 0（僅 a[0] 為 1，其餘自動補 0）',
        '1, 1, 1, 1, 1, 1（全部元素皆為 1）',
        '1 後面全部為無法預測的垃圾值',
        '編譯錯誤：初始值個數不足 6 個'
      ],
      answer: 0,
      hint: '只有給定部分初始值時，C 語言會把後面未指定的元素全部補 0，而不是複製第一個值！',
      solutionHtml: '答案：(A) <code>1, 0, 0, 0, 0, 0</code>。若要全部為 0 可寫 <code>int a[6] = {0};</code>，但寫 <code>{1}</code> 只會讓 a[0]=1。',
      explain: '這是最常見的期末考陷阱：int a[6]={1} 只有 a[0]=1，其餘皆補 0。'
    }),
    2: () => ({
      type: 'code-blank',
      title: '找尋陣列最大值（避免全負數陷阱）',
      prompt: '完成下方找出整數陣列最大值的程式碼，確保當陣列全為負數（如 {-9, -3, -15, -2}）時也能正確運作。',
      code:
`int a[4] = {-9, -3, -15, -2};
int maxVal = __BLANK_0__;
for (int i = __BLANK_1__; i < 4; i++) {
    if (__BLANK_2__) {
        maxVal = a[i];
    }
}`,
      tokens: ['a[0]', '0', '1', 'a[i] > maxVal', 'a[i] < maxVal', 'a[3]'],
      blanks: [
        { accept: ['a[0]'], width: 10 },
        { accept: ['1', '0'], width: 8 },
        { accept: ['a[i]>maxVal', 'maxVal<a[i]'], width: 16 }
      ],
      hint: '若 maxVal 設成 0，全負數陣列會錯回傳 0；應該以陣列第一個元素當初始基準！',
      solutionHtml: '(1) <code>a[0]</code>，(2) <code>1</code>（或 0），(3) <code>a[i] > maxVal</code>。',
      explain: '找最大值／最小值務必先將基準設為 a[0]，不可假設初始值為 0。'
    }),
    3: () => ({
      type: 'code-blank',
      title: '費氏數列陣列與氣泡／選擇排序',
      prompt: '完成費氏數列遞推公式，並填入將陣列由小到大排序的交換判斷條件。',
      code:
`int fab[10];
fab[0] = 0; fab[1] = 1;
for (int i = 2; i < 10; i++)
    fab[i] = __BLANK_0__;

// 將陣列 a[0..n-1] 由小到大排序
for (int i = 0; i < n - 1; i++)
    for (int j = i + 1; j < n; j++)
        if (__BLANK_1__) {
            int tmp = a[i];
            a[i] = a[j];
            a[j] = __BLANK_2__;
        }`,
      tokens: ['fab[i-1] + fab[i-2]', 'a[i] > a[j]', 'a[i] < a[j]', 'tmp', 'a[i]'],
      blanks: [
        { accept: ['fab[i-1]+fab[i-2]', 'fab[i-2]+fab[i-1]'], width: 22 },
        { accept: ['a[i]>a[j]', 'a[j]<a[i]'], width: 14 },
        { accept: ['tmp'], width: 10 }
      ],
      hint: '由小到大排序時，若前面 a[i] 比後面 a[j] 大就要交換。',
      solutionHtml: '(1) <code>fab[i-1] + fab[i-2]</code>，(2) <code>a[i] > a[j]</code>，(3) <code>tmp</code>。',
      explain: '由小到大排序條件為 a[i] > a[j]；若改成由大到小則是 a[i] < a[j]。'
    }),
    4: () => makePassByAddressTrace(),
    5: () => ({
      type: 'code-blank',
      title: '二分搜尋法核心程式碼填空',
      prompt: '完成標準二分搜尋法函式（陣列已由小到大排序），找到回傳索引，找不到回傳 -1。',
      mockTitle: '二分搜尋法實作填空',
      mockPrompt: '補完已排序陣列之二分搜尋函式，命中回傳索引，否則回傳 -1。',
      code:
`int binarySearch(int a[], int n, int key) {
    int left = 0, right = __BLANK_0__;
    while (__BLANK_1__) {
        int mid = __BLANK_2__;
        if (a[mid] == key) return mid;
        else if (a[mid] < key) left = __BLANK_3__;
        else right = __BLANK_4__;
    }
    return -1;
}`,
      tokens: ['n - 1', 'n', 'left <= right', 'left < right', '(left + right) / 2', 'mid + 1', 'mid - 1'],
      blanks: [
        { accept: ['n-1'], width: 10 },
        { accept: ['left<=right', 'right>=left'], width: 16 },
        { accept: ['(left+right)/2', 'left+(right-left)/2'], width: 20 },
        { accept: ['mid+1'], width: 10 },
        { accept: ['mid-1'], width: 10 }
      ],
      hint: '注意迴圈條件必須有等號 left <= right，否則單一元素區間會漏掉！',
      solutionHtml: '(1) <code>n - 1</code>，(2) <code>left <= right</code>，(3) <code>(left + right) / 2</code>，(4) <code>mid + 1</code>，(5) <code>mid - 1</code>。',
      explain: '二分搜尋四個關鍵：right=n-1、while(left<=right)、mid=(left+right)/2、區間縮減為 mid+1 / mid-1。'
    }),
    6: () => makeBinarySearchTracePuzzle(),
    7: () => ({
      type: 'choice',
      title: '二維陣列作為函式參數規則',
      prompt: '欲將 int score[4][5] 傳入函式 calc，下列哪一個函式參數宣告「合法」？',
      options: [
        'void calc(int a[][5], int rows)',
        'void calc(int a[4][], int cols)',
        'void calc(int a[][], int r, int c)',
        'void calc(int a[5][4])'
      ],
      answer: 0,
      hint: 'C 語言計算二維陣列位址需要知道每列有幾個元素（第二維行的個數）。',
      solutionHtml: '答案：(A) <code>void calc(int a[][5], int rows)</code>。二維陣列傳入函式時，第一維可省略，但<strong>第二維（行數）必須明確填寫</strong>。',
      explain: '編譯器計算 a[i][j] 位址需乘上第二維寬度，故第二維不可留空。'
    }),
    8: () => makeMatMulPuzzle(false),
    9: () => makeAdjMatrixPuzzle(4),
    10: () => ({
      type: 'code-blank',
      title: '矩陣相乘三層迴圈實作（無提示大師）',
      prompt: '完成 A[p][q] 與 B[q][r] 相乘存入 C[p][r] 的核心三層迴圈程式碼。',
      mockTitle: '矩陣相乘三層迴圈實作',
      mockPrompt: '補完計算矩陣乘積 C[p][r] = A[p][q] × B[q][r] 之迴圈程式。',
      code:
`for (int i = 0; i < p; i++) {
    for (int j = 0; j < r; j++) {
        C[i][j] = __BLANK_0__;
        for (int k = 0; k < __BLANK_1__; k++) {
            C[i][j] += __BLANK_2__;
        }
    }
}`,
      blanks: [
        { accept: ['0'], width: 8 },
        { accept: ['q'], width: 8 },
        { accept: ['A[i][k]*B[k][j]', 'B[k][j]*A[i][k]'], width: 20 }
      ],
      hint: '每次計算新的一格 C[i][j] 前必須先歸零，內層 k 走訪共同維度 q。',
      solutionHtml: '(1) <code>0</code>，(2) <code>q</code>，(3) <code>A[i][k] * B[k][j]</code>。',
      explain: 'C[i][j] 必須先歸零，再以 k 從 0 到 q-1 累加 A[i][k] * B[k][j]。'
    }),
    11: () => ({
      type: 'code-blank',
      title: '最大列和與主對角線總和',
      prompt: '完成計算 N×N 方陣的主對角線和（a[0][0]+a[1][1]+...）以及找出最大列和的程式碼。',
      mockTitle: '二維方陣列和與主對角線和',
      mockPrompt: '補完計算 N×N 方陣主對角線和與最大列和之程式碼。',
      code:
`int diag = 0, maxRow = -999999;
for (int i = 0; i < N; i++) {
    diag += __BLANK_0__;
    int rowSum = __BLANK_1__;
    for (int j = 0; j < N; j++) {
        rowSum += __BLANK_2__;
    }
    if (rowSum > maxRow) maxRow = __BLANK_3__;
}`,
      blanks: [
        { accept: ['a[i][i]'], width: 12 },
        { accept: ['0'], width: 8 },
        { accept: ['a[i][j]'], width: 12 },
        { accept: ['rowSum'], width: 12 }
      ],
      hint: '主對角線列索引等於行索引；每一列開始前 rowSum 要重新歸零！',
      solutionHtml: '(1) <code>a[i][i]</code>，(2) <code>0</code>，(3) <code>a[i][j]</code>，(4) <code>rowSum</code>。',
      explain: '主對角線元素即 a[i][i]；計算各列總和時，rowSum 必須在每列外層迴圈內歸零。'
    }),
    12: () => ({
      type: 'output-input',
      title: '二分搜尋最大比較次數與樂透二獎判斷',
      prompt: '回答兩道 Ch6 高頻考題：(1) 陣列有 1023 筆已排序資料，二分搜尋最多比較幾次？(2) 陣列有 2^20 筆資料，最多比較幾次？',
      mockTitle: '二分搜尋比較次數上限',
      mockPrompt: '分別填入陣列長度為 1023 筆與 2^20 (=1048576) 筆已排序資料時，二分搜尋之最多比較次數。',
      fields: [
        { label: 'n = 1023 最多比較次數', accept: ['10'], mode: 'num' },
        { label: 'n = 2^20 (= 1048576) 最多比較次數（依講義 ⌊log₂n⌋+1 或 log₂n 取上限，此處填講義標準 21 或 20）', accept: ['20', '21'], mode: 'num' }
      ],
      hint: '1023 = 2^10 - 1，⌊log₂(1023)⌋ + 1 = 9 + 1 = 10 次。',
      solutionHtml: 'n=1023 → <code>10</code> 次；n=2^20 → <code>20</code> 或 <code>21</code> 次。',
      explain: '二分搜尋最多比較次數為 ⌊log₂n⌋ + 1，n=1023 時為 9+1=10 次。'
    }),
    13: () => makeMatMulPuzzle(true),
    14: () => makeAdjMatrixPuzzle(5),
    15: () => ({
      type: 'code-blank',
      title: '不重複亂數洗牌與樂透二獎判定',
      prompt: '完成「陣列洗牌產生不重複亂數」與「樂透二獎（4 個一般號＋1 個特別號）」判斷條件。',
      mockTitle: '陣列洗牌與樂透中獎判定',
      mockPrompt: '補完陣列洗牌交換與樂透二獎（中 4 一般號且中 1 特別號）之條件式。',
      code:
`// 1~49 洗牌交換
for (int i = 0; i < 49; i++) num[i] = i + 1;
for (int k = 0; k < 10000; k++) {
    int p1 = rand() % __BLANK_0__;
    int p2 = rand() % 49;
    int t = num[p1]; num[p1] = __BLANK_1__; num[p2] = t;
}
// 判斷二獎：4 一般號 + 1 特別號
if (__BLANK_2__) printf("Second Prize\\n");`,
      blanks: [
        { accept: ['49'], width: 8 },
        { accept: ['num[p2]'], width: 12 },
        { accept: ['count_general==4&&count_extra==1', 'count_extra==1&&count_general==4'], width: 32 }
      ],
      hint: '陣列索引為 0..48 故 mod 49；樂透二獎使用 count_general 與 count_extra 搭配 && 判斷。',
      solutionHtml: '(1) <code>49</code>，(2) <code>num[p2]</code>，(3) <code>count_general == 4 && count_extra == 1</code>。',
      explain: '陣列洗牌法保證不重複且效率高；二獎須同時滿足 count_general==4 && count_extra==1。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pool = [
      () => makeMatMulPuzzle(true),
      () => makeAdjMatrixPuzzle(5),
      () => makeBinarySearchTracePuzzle(),
      () => makePassByAddressTrace(),
      STATIC_LEVELS[5],
      STATIC_LEVELS[10],
      STATIC_LEVELS[11]
    ];
    return pool[(lv - 1) % pool.length]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'matmul_code') return STATIC_LEVELS[10]();
    if (id === 'matmul_calc') return makeMatMulPuzzle(true);
    if (id === 'bsearch_code') return STATIC_LEVELS[5]();
    if (id === 'bsearch_trace') return makeBinarySearchTracePuzzle();
    if (id === 'adj_matrix') return makeAdjMatrixPuzzle(5);
    if (id === 'pass_addr') return makePassByAddressTrace();
    return STATIC_LEVELS[11]();
  }

  const TAGS = ['初始值', '最大值', '排序', '傳位址', '二分程式', '二分追蹤', '2D參數', '矩陣乘', '相鄰矩陣', '三層迴圈', '對角線和', '比較次數', '負數矩陣', '5點圖', '洗牌樂透'];

  window.ArrayModule = E.createModule({
    id: 'arr',
    containerId: 'subject-arr',
    title: 'Ch6 數字陣列、矩陣乘法與相鄰矩陣',
    subtitle: '互動模擬二分搜尋、矩陣相乘與無向圖相鄰矩陣，並從基礎初始值一路闖關到期末考題！',
    storageKey: 'cpp_prog_arr_v1',
    worldNames: ['世界 1：陣列與矩陣實戰（Ch6）', '世界 2：陣列極限強化'],
    levelTag: lv => TAGS[(lv - 1) % TAGS.length],
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });
})();
