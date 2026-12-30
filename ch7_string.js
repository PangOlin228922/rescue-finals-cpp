// =========================================================================
// 模式 2：Ch7 字元與字串（char[]、'\0'/'\n'、<string.h>、大數、C++ string）
// =========================================================================
(function () {
  'use strict';
  const E = window.ProgEngine;

  // 繪製字元陣列記憶體格
  function renderCharCells(str, opts) {
    const arrSize = (opts && opts.arrSize) || Math.max(8, str.length + 2);
    const hasNewline = opts && opts.hasNewline;
    const chars = [];
    for (let i = 0; i < str.length && chars.length < arrSize - (hasNewline ? 2 : 1); i++) {
      chars.push({ ch: str[i], kind: 'char' });
    }
    if (hasNewline && chars.length < arrSize - 1) chars.push({ ch: '\\n', kind: 'nl' });
    chars.push({ ch: '\\0', kind: 'null' });
    while (chars.length < arrSize) chars.push({ ch: '?', kind: 'dim' });

    const strlenVal = chars.findIndex(c => c.kind === 'null');
    const html = chars.map((c, idx) => {
      const cls = c.kind === 'null' ? 'arr-cell is-null'
        : (c.kind === 'nl' ? 'arr-cell is-nl'
        : (c.kind === 'dim' ? 'arr-cell is-dim' : 'arr-cell'));
      const display = c.ch === ' ' ? '␣' : c.ch;
      const tag = c.kind === 'null' ? '結束字元' : (c.kind === 'nl' ? '換行符' : (c.kind === 'dim' ? '未使用' : `ASCII ${c.ch.charCodeAt(0)}`));
      return `<div class="${cls}"><span class="arr-idx">[${idx}]</span><span class="arr-val">${E.escHtml(display)}</span><span class="arr-tag">${tag}</span></div>`;
    }).join('');
    return { html, strlenVal, sizeofVal: arrSize };
  }

  // =========================================================================
  // 自由互動沙盒：scanf / gets / fgets 記憶體格對照 ＋ 凱撒/迴文/11倍數實驗室
  // =========================================================================
  function buildSandbox(container) {
    container.innerHTML = `
      <div class="sub-tabs" style="padding-top:0;border-top:none;">
        <button type="button" class="sub-tab-btn active" data-sb="mem">📦 scanf / gets / fgets 記憶體格對照</button>
        <button type="button" class="sub-tab-btn" data-sb="algo">🔐 凱撒解碼・迴文・大數 11 倍數</button>
      </div>
      <div data-sb-body="mem"></div>
      <div data-sb-body="algo" class="hidden"></div>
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

    // --- Tab 1: 字串記憶體格對照 ---
    const memBox = container.querySelector('[data-sb-body="mem"]');
    let sampleInput = 'Hi C';
    let readMode = 'fgets';

    function renderMem() {
      const effectiveStr = readMode === 'scanf' ? sampleInput.split(/\s+/)[0] : sampleInput;
      const res = renderCharCells(effectiveStr, { arrSize: 10, hasNewline: readMode === 'fgets' });
      const desc = readMode === 'scanf'
        ? 'scanf("%s", a)：遇到空白就會停止！不需要加 &，結尾補 \\0。'
        : (readMode === 'gets'
          ? 'gets(a)：讀取整行（含空白），捨棄 \\n 並補上 \\0。'
          : 'fgets(a, 10, stdin)：最多讀 9 個字元並保留 \\n（故 strlen 多 1！），最後補 \\0。');

      memBox.innerHTML = `
        <div class="sandbox-panel">
          <h3>char a[10] 在記憶體中的實際儲存配置</h3>
          <div class="controls-group">
            <label style="font-size:13px;font-weight:700;">鍵盤輸入（按下 Enter）：
              <input type="text" class="cell-input wide" data-mem-inp value="${E.escHtml(sampleInput)}" maxlength="8" />
            </label>
            <button type="button" class="btn ${readMode === 'scanf' ? 'primary' : ''}" data-rm="scanf">scanf("%s")</button>
            <button type="button" class="btn ${readMode === 'gets' ? 'primary' : ''}" data-rm="gets">gets(a)</button>
            <button type="button" class="btn ${readMode === 'fgets' ? 'primary' : ''}" data-rm="fgets">fgets(a,10,stdin)</button>
          </div>
          <div style="font-size:13px;font-weight:700;color:#1e3a8a;">${E.escHtml(desc)}</div>
          <div class="array-row">${res.html}</div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">
            <span class="pill-info">strlen(a) = ${res.strlenVal}</span>
            <span class="pill-info">sizeof(a) = ${res.sizeofVal} bytes</span>
            <span class="pill-info">去除換行技巧：if (a[len-1]=='\\n') a[len-1]='\\0';</span>
          </div>
        </div>
      `;
      memBox.querySelector('[data-mem-inp]').addEventListener('input', e => {
        sampleInput = e.target.value;
        renderMem();
      });
      memBox.querySelectorAll('[data-rm]').forEach(btn => {
        btn.addEventListener('click', () => {
          readMode = btn.dataset.rm;
          renderMem();
        });
      });
    }
    renderMem();

    // --- Tab 2: 凱撒解碼 / 迴文 / 大數 11 倍數 ---
    const algoBox = container.querySelector('[data-sb-body="algo"]');
    let caesarIn = 'ABCXYZ';
    let palIn = 'ABCDCBA';
    let big11In = '2937';

    function renderAlgo() {
      const decoded = caesarIn.toUpperCase().split('').map(ch => {
        const c = ch.charCodeAt(0);
        if (c >= 68 && c <= 90) return String.fromCharCode(c - 3);
        if (c >= 65 && c <= 67) return String.fromCharCode(c + 23);
        return ch;
      }).join('');

      let isPal = true;
      let i = 0, j = palIn.length - 1;
      const palSteps = [];
      while (i < j) {
        const same = palIn[i] === palIn[j];
        palSteps.push(`i=${i}('${palIn[i]}') vs j=${j}('${palIn[j]}') → ${same ? '相同' : '不同(break!)'}`);
        if (!same) { isPal = false; break; }
        i++; j--;
      }

      const digits = big11In.replace(/[^0-9]/g, '');
      let odd = 0, even = 0;
      for (let k = 0; k < digits.length; k++) {
        const d = digits.charCodeAt(k) - 48;
        if (k % 2 === 0) odd += d; else even += d;
      }
      const diff = odd - even;
      const is11 = digits.length > 0 && (diff % 11 === 0);

      algoBox.innerHTML = `
        <div class="sandbox-grid">
          <div class="sandbox-panel">
            <h3>1. 密文解碼（凱撒左移 3）</h3>
            <label style="font-size:12.5px;font-weight:700;">輸入大寫密文：
              <input type="text" class="cell-input wide" data-caesar value="${E.escHtml(caesarIn)}" />
            </label>
            <div style="font-size:13px;">規則：<code>D~Z → ch - 3</code>，<code>A~C → ch + 23</code></div>
            <div class="pill-info" style="font-size:14px;">解碼結果：${E.escHtml(decoded)}</div>
          </div>

          <div class="sandbox-panel">
            <h3>2. 雙指標迴文判斷（Palindrome）</h3>
            <label style="font-size:12.5px;font-weight:700;">輸入字串：
              <input type="text" class="cell-input wide" data-pal value="${E.escHtml(palIn)}" />
            </label>
            <div style="font-size:12.5px;line-height:1.6;">${palSteps.map(s => `<div>${E.escHtml(s)}</div>`).join('') || '單字元必為迴文'}</div>
            <div class="pill-info" style="background:${isPal ? '#dcfce7' : '#fee2e2'};color:${isPal ? '#15803d' : '#dc2626'};border-color:transparent;">
              結果：${isPal ? '是迴文 (i >= j)' : '不是迴文 (提早 break)'}
            </div>
          </div>

          <div class="sandbox-panel">
            <h3>3. CPE 10460 大數 11 倍數檢驗</h3>
            <label style="font-size:12.5px;font-weight:700;">輸入任意長整數：
              <input type="text" class="cell-input wide" data-big11 value="${E.escHtml(big11In)}" />
            </label>
            <div style="font-size:12.5px;">奇數位和 = ${odd}，偶數位和 = ${even}，差值 = ${diff}</div>
            <div class="pill-info" style="background:${is11 ? '#dcfce7' : '#fee2e2'};color:${is11 ? '#15803d' : '#dc2626'};border-color:transparent;">
              ${digits || '(空)'} ${is11 ? 'is a multiple of 11.' : 'is not a multiple of 11.'}
            </div>
          </div>
        </div>
      `;

      algoBox.querySelector('[data-caesar]').addEventListener('input', e => { caesarIn = e.target.value; renderAlgo(); });
      algoBox.querySelector('[data-pal]').addEventListener('input', e => { palIn = e.target.value; renderAlgo(); });
      algoBox.querySelector('[data-big11]').addEventListener('input', e => { big11In = e.target.value; renderAlgo(); });
    }
    renderAlgo();
  }

  // =========================================================================
  // 關卡題庫（Ch7 全重點覆蓋）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'table-fill',
      title: "字元 'a'、字串 \"a\" 與空字串 \"\" 的 sizeof",
      prompt: '填寫下列各項目在 C 語言中佔用的位元組數（sizeof 值）。提示：字串結尾會多存一個 \\0！',
      firstColHead: true,
      headers: ['表示式', 'sizeof 結果 (bytes)'],
      rows: [
        ["sizeof('a')  // 在 C++ 為 char(1)，寫 1", { blank: true, accept: ['1'], mode: 'num' }],
        ['sizeof("a")', { blank: true, accept: ['2'], mode: 'num' }],
        ['sizeof("")', { blank: true, accept: ['1'], mode: 'num' }],
        ['sizeof("Hello")', { blank: true, accept: ['6'], mode: 'num' }]
      ],
      hint: '字串常數會自動在尾端加上結束字元 \\0，所以 "a" 佔 2 bytes、"" 佔 1 byte。',
      solutionHtml: "<code>sizeof('a')=1</code>, <code>sizeof(\"a\")=2</code>, <code>sizeof(\"\")=1</code>, <code>sizeof(\"Hello\")=6</code>。",
      explain: '字串永遠比可見字元數多 1 個 byte 用來存放 \\0。'
    }),
    2: () => ({
      type: 'choice',
      title: 'gets() 與 fgets() 的 strlen 差異陷阱',
      prompt: '宣告 char a[20]; 若使用者輸入 "ABC" 後按下 Enter，分別用 gets(a) 與 fgets(a, 20, stdin) 讀取，其 strlen(a) 各為何？',
      options: [
        'gets 得 3；fgets 得 4（因為 fgets 會連同換行符 \\n 一起讀入）',
        '兩者皆得 3',
        'gets 得 4；fgets 得 3',
        '兩者皆得 4（因為含 \\0）'
      ],
      answer: 0,
      hint: 'strlen 不計算 \\0，但會計算字串裡包含的 \\n！',
      solutionHtml: '答案：(A)。<code>fgets</code> 會把 <code>\\n</code> 存入陣列，所以 <code>strlen</code> 比 <code>gets</code> 多 1。',
      explain: '使用 fgets 後若要比對字串或算純字元數，必須先把尾端 \\n 換成 \\0。'
    }),
    3: () => ({
      type: 'output-input',
      title: '<string.h> 連續串接追蹤（Ch7 講義原題）',
      prompt: '追蹤下列 C 程式片段，寫出最終 s3 的內容與 strlen(s3) 的值。',
      mockTitle: '字串函式串接追蹤',
      mockPrompt: '寫出下方程式執行完畢後 s3 的字串內容與 strlen(s3) 數值。',
      code:
`char s1[20] = "He", s2[20] = "She", s3[20] = "We";
strcat(strcat(strcpy(s3, s1), " & "), s2);
printf("%s\\n%d\\n", s3, (int)strlen(s3));`,
      fields: [
        { label: 's3 字串內容', accept: ['He & She'], mode: 'output' },
        { label: 'strlen(s3) 數值', accept: ['8'], mode: 'num' }
      ],
      hint: '由內往外算：strcpy(s3, s1) 讓 s3 變 "He" → 接 " & " → 再接 "She"。注意空白也算字元！',
      solutionHtml: 's3 = <code>He & She</code>，共 8 個字元（H, e, 空白, &, 空白, S, h, e）。',
      explain: 'strcpy/strcat 回傳值即目標字串指標，因此可巢狀串接呼叫。'
    }),
    4: () => ({
      type: 'choice',
      title: '字串比較與賦值常見編譯／邏輯錯誤',
      prompt: '已知 char s1[20] = "cat", s2[20] = "cat"; 下列哪段寫法可以正確判斷 s1 與 s2 內容完全相同？',
      options: [
        'if (strcmp(s1, s2) == 0)',
        'if (s1 == s2)',
        'if (strcmp(s1, s2) == 1)',
        'if (strcpy(s1, s2))'
      ],
      answer: 0,
      hint: 's1 == s2 比的是記憶體位址！strcmp 相等時回傳的是 0（差值為 0）。',
      solutionHtml: '答案：(A) <code>strcmp(s1, s2) == 0</code>。',
      explain: 'C 語言不可用 == 比較字元陣列內容，也不可用 = 直接賦值，須使用 strcmp / strcpy。'
    }),
    5: () => ({
      type: 'code-blank',
      title: '密文解碼（凱撒左移 3 字元）',
      prompt: '將只含大寫英文的密文字串 a 解碼（每個字母往前推 3 格，D→A、C→Z、B→Y、A→X）。',
      mockTitle: '凱撒密碼解碼實作',
      mockPrompt: '補完大寫英文字母左移 3 格之解碼條件與轉換式。',
      code:
`for (int i = 0; a[i] != '\\0'; i++) {
    if (a[i] >= 'D' && a[i] <= 'Z')
        a[i] = __BLANK_0__;
    else if (a[i] >= 'A' && a[i] <= 'C')
        a[i] = __BLANK_1__;
}`,
      tokens: ['a[i] - 3', 'a[i] + 23', 'a[i] + 3', 'a[i] - 23'],
      blanks: [
        { accept: ['a[i]-3'], width: 12 },
        { accept: ['a[i]+23'], width: 12 }
      ],
      hint: '26 個字母中，左移 3 格遇到 A/B/C 會繞回 X/Y/Z，ASCII 差值為 +23！',
      solutionHtml: '(1) <code>a[i] - 3</code>，(2) <code>a[i] + 23</code>。',
      explain: "'A'(65) + 23 = 88('X')，'C'(67) + 23 = 90('Z')。"
    }),
    6: () => ({
      type: 'code-blank',
      title: '字串轉整數（實作 atoi 邏輯）',
      prompt: '將只含數字字元的字串 b（如 "458"）手動轉成整數存入 sum，不可呼叫 atoi()。',
      mockTitle: '手寫字串轉整數',
      mockPrompt: '補完迴圈內將數字字元陣列 b 轉為整數 sum 的運算式。',
      code:
`int sum = 0;
for (int i = 0; b[i] != '\\0'; i++) {
    sum = __BLANK_0__ + (__BLANK_1__);
}`,
      tokens: ['sum * 10', "b[i] - '0'", "b[i] - 48", 'sum + 10', 'b[i]'],
      blanks: [
        { accept: ['sum*10', '10*sum'], width: 12 },
        { accept: ["b[i]-'0'", 'b[i]-48'], width: 14 }
      ],
      hint: "每讀進一位新數字，原本累積的 sum 要進位乘 10，並把字元減去 '0' 轉成數值 0~9。",
      solutionHtml: "(1) <code>sum * 10</code>，(2) <code>b[i] - '0'</code>（或 <code>b[i] - 48</code>）。",
      explain: "字元 '0' 的 ASCII 為 48，故 b[i] - '0' 可得對應數字。"
    }),
    7: () => ({
      type: 'code-blank',
      title: '雙指標迴文判斷（Palindrome）',
      prompt: '完成利用前後索引 i、j 檢查字串 str 是否為迴文的程式。',
      mockTitle: '雙指標迴文判斷實作',
      mockPrompt: '補完檢查字串 str 是否為迴文之迴圈條件與最終判斷式。',
      code:
`int len = strlen(str);
int i = 0, j = __BLANK_0__;
while (i < j) {
    if (__BLANK_1__) break;
    i++;
    j--;
}
if (__BLANK_2__) printf("Yes\\n");
else printf("No\\n");`,
      blanks: [
        { accept: ['len-1'], width: 10 },
        { accept: ['str[i]!=str[j]', 'str[j]!=str[i]'], width: 18 },
        { accept: ['i>=j', 'j<=i'], width: 10 }
      ],
      hint: '若中途都沒 break，迴圈結束時左指標 i 會大於或等於右指標 j。',
      solutionHtml: '(1) <code>len - 1</code>，(2) <code>str[i] != str[j]</code>，(3) <code>i >= j</code>。',
      explain: '奇數長度最後會相遇於 i==j，偶數長度會交錯為 i>j，故以 i >= j 判定成功。'
    }),
    8: () => ({
      type: 'code-blank',
      title: 'CPE 10460：You can say 11（大數處理）',
      prompt: '數字最長達 1000 位數，以字串讀入直到輸入 "0" 為止，請完成讀入終止條件與 11 倍數判定。',
      mockTitle: '大數 11 倍數判斷（CPE 10460）',
      mockPrompt: '補完大數 11 倍數題目之迴圈中止條件、字元轉數值及 11 倍數判定式。',
      code:
`char a[1005];
while (scanf("%s", a) != EOF && __BLANK_0__) {
    int odd = 0, even = 0;
    for (int i = 0; a[i] != '\\0'; i++) {
        if (i % 2 == 0) odd += __BLANK_1__;
        else even += a[i] - '0';
    }
    if (__BLANK_2__)
        printf("%s is a multiple of 11.\\n", a);
    else
        printf("%s is not a multiple of 11.\\n", a);
}`,
      blanks: [
        { accept: ['strcmp(a,"0")!=0', 'strcmp("0",a)!=0'], width: 22 },
        { accept: ["a[i]-'0'", 'a[i]-48'], width: 12 },
        { accept: ['(odd-even)%11==0', '(even-odd)%11==0', 'abs(odd-even)%11==0'], width: 22 }
      ],
      hint: '輸入字串為 "0" 時結束要用 strcmp；奇數位和與偶數位和之差能被 11 整除即為 11 的倍數。',
      solutionHtml: '(1) <code>strcmp(a, "0") != 0</code>，(2) <code>a[i] - \'0\'</code>，(3) <code>(odd - even) % 11 == 0</code>。',
      explain: '超過 20 位數的整數無法存於 long long，必須以字元陣列逐位模擬。'
    }),
    9: () => ({
      type: 'code-blank',
      title: '二維字串陣列二分搜尋',
      prompt: '已排序字串陣列 a[0..n-1] 中搜尋 key，請補完使用 strcmp 決定往左或往右縮減區間的程式碼。',
      mockTitle: '二維字串陣列二分搜尋',
      mockPrompt: '補完二維字串陣列二分搜尋的比較與區間更新敘述。',
      code:
`int left = 0, right = n - 1;
while (left <= right) {
    int mid = (left + right) / 2;
    int cmp = __BLANK_0__;
    if (cmp == 0) return mid;
    else if (cmp > 0) right = __BLANK_1__;
    else left = __BLANK_2__;
}`,
      blanks: [
        { accept: ['strcmp(a[mid],key)'], width: 22 },
        { accept: ['mid-1'], width: 10 },
        { accept: ['mid+1'], width: 10 }
      ],
      hint: '當 strcmp(a[mid], key) > 0 表示 a[mid] 字典序比 key 大，答案只能在左半邊！',
      solutionHtml: '(1) <code>strcmp(a[mid], key)</code>，(2) <code>mid - 1</code>，(3) <code>mid + 1</code>。',
      explain: '字串二分搜尋與數字版完全一致，只是將比較運算子換成 strcmp(a[mid], key)。'
    }),
    10: () => ({
      type: 'code-blank',
      title: '相異字串排序（次數降冪＋字典升冪）',
      prompt: '講義必考題：將相異字串 str[] 依出現次數 count[] 由大到小排序；若次數相同則依字典順序由小到大排序。填入交換條件！',
      mockTitle: '相異字串複合條件排序',
      mockPrompt: '填入交換條件：優先依 count 由大到小；count 相同時依 str 字典順序由小到大。',
      code:
`for (int i = 0; i < m - 1; i++) {
    for (int j = i + 1; j < m; j++) {
        if (__BLANK_0__ || (count[i] == count[j] && __BLANK_1__)) {
            int tc = count[i]; count[i] = count[j]; count[j] = tc;
            char ts[50]; strcpy(ts, str[i]); strcpy(str[i], str[j]); strcpy(str[j], ts);
        }
    }
}`,
      blanks: [
        { accept: ['count[i]<count[j]', 'count[j]>count[i]'], width: 20 },
        { accept: ['strcmp(str[i],str[j])>0', 'strcmp(str[j],str[i])<0'], width: 26 }
      ],
      hint: '次數由大到小→小的放後面（count[i] < count[j] 交換）；字典由小到大→大的放後面（strcmp > 0 交換）。',
      solutionHtml: '(1) <code>count[i] < count[j]</code>，(2) <code>strcmp(str[i], str[j]) > 0</code>。',
      explain: '雙重條件排序常考「主鍵降冪、次鍵升冪」，務必確認不等號與 strcmp 正負號方向。'
    }),
    11: () => ({
      type: 'output-input',
      title: 'C++ string 成員函式輸出追蹤',
      prompt: '追蹤下方 C++ 程式執行結果，填入 substr、find 與 length 輸出。',
      mockTitle: 'C++ string 成員函式追蹤',
      mockPrompt: '寫出下方 C++ 程式三行輸出結果。',
      code:
`string s = "ComputerScience";
cout << s.substr(0, 8) << endl;
cout << s.find("Sci") << endl;
cout << s.length() << endl;`,
      fields: [
        { label: '第 1 行輸出 s.substr(0, 8)', accept: ['Computer'], mode: 'output' },
        { label: '第 2 行輸出 s.find("Sci")', accept: ['8'], mode: 'num' },
        { label: '第 3 行輸出 s.length()', accept: ['15'], mode: 'num' }
      ],
      hint: 'substr(起始索引, 擷取長度)！find 回傳子字串首次出現的 0-based 索引。',
      solutionHtml: '第 1 行 <code>Computer</code>，第 2 行 <code>8</code>，第 3 行 <code>15</code>。',
      explain: 'C++ string 的 substr 第二個參數是「長度」而非結束索引。'
    }),
    12: () => ({
      type: 'code-blank',
      title: 'C++ stringstream 逗號切割 + cin.get() 清緩衝',
      prompt: '先讀整數 n 後要緊接用 getline 讀整行，再用 stringstream 以逗號 "," 切割每個欄位。補完關鍵敘述。',
      mockTitle: 'C++ getline 與 stringstream 切割',
      mockPrompt: '補完清除換行符並以逗號切割 stringstream 的 C++ 敘述。',
      code:
`int n;
(cin >> n).__BLANK_0__;
string line, tok;
__BLANK_1__(cin, line);
stringstream ss(line);
while (getline(ss, tok, __BLANK_2__)) {
    cout << tok << endl;
}`,
      blanks: [
        { accept: ['get()', 'ignore()'], width: 12 },
        { accept: ['getline'], width: 12 },
        { accept: ["','"], width: 8 }
      ],
      hint: 'cin >> n 後會殘留換行符，需 .get() 清除；getline 第三個參數為單引號字元分隔符！',
      solutionHtml: "(1) <code>get()</code>，(2) <code>getline</code>，(3) <code>','</code>。",
      explain: "混用 cin >> 與 getline 時務必吃掉換行符；stringstream 搭配 getline(ss, tok, ',') 是切分 CSV 的標準寫法。"
    }),
    13: () => ({
      type: 'choice',
      title: 'strncpy 與中文字元空間陷阱',
      prompt: '關於 C 語言字元與字串，下列敘述何者「正確」？',
      options: [
        'strncpy(dst, src, n) 若 src 長度 >= n 時不會自動補 \\0，需手動加上',
        'char name[7] 在 UTF-8 編碼下最多可放 3 個中文字',
        '多重測資讀到空白行結束可用 while(scanf("%s", a) != "")',
        'fgets(a, 10, stdin) 最多可讀入 10 個可見字元'
      ],
      answer: 0,
      hint: 'UTF-8 每個中文字佔 3 bytes，name[7] 留 1 byte 給 \\0 只剩 6 bytes = 2 個中文字！',
      solutionHtml: '答案：(A)。<code>strncpy</code> 超過長度不會自動補 <code>\\0</code>；UTF-8 中文字佔 3 bytes，<code>char name[7]</code> 最多放 2 個中文字；<code>fgets(a,10,stdin)</code> 最多讀 9 字元。',
      explain: 'strncpy 不保證結尾有 \\0，是最容易造成字串越界印出亂碼的陷阱。'
    }),
    14: () => ({
      type: 'output-input',
      title: '字串內連續數字總和追蹤',
      prompt: '程式掃描字串 "ab12c305d7" 並將連續數字視為完整整數累加（即 12 + 305 + 7），請寫出最後總和與遇到字元 \'0\'~\'9\' 時判斷函式名稱。',
      mockTitle: '字串連續數字總和計算',
      mockPrompt: '輸入字串為 "x45y108z9"，計算字串中所有連續正整數的總和。',
      code:
`// 輸入字串 s = "ab12c305d7"
// 連續數字片段分別為 12、305、7`,
      fields: [
        { label: '總和數值', accept: ['324'], mode: 'num' },
        { label: '<ctype.h> 判斷是否為數字字元的函式名', accept: ['isdigit', 'isdigit()'], mode: 'code' }
      ],
      hint: '12 + 305 + 7 = 324；<ctype.h> 中判斷 0~9 字元的函式為 isdigit。',
      solutionHtml: '總和 = <code>324</code>，函式名為 <code>isdigit</code>。',
      explain: '掃描字串累加連續數字時，記得迴圈結束後也要把最後一段尚未加進總和的 num 加上！'
    }),
    15: () => ({
      type: 'code-blank',
      title: '去除 fgets 換行與字串反轉綜合實作',
      prompt: '讀入一行字串後先移除尾端 \\n，再使用頭尾交換法原地反轉字串。',
      mockTitle: 'fgets 換行清理與字串原地反轉',
      mockPrompt: '補完移除 fgets 尾端換行字元與頭尾原地交換反轉字串的程式碼。',
      code:
`fgets(s, 100, stdin);
int len = strlen(s);
if (len > 0 && s[len - 1] == __BLANK_0__) {
    s[len - 1] = __BLANK_1__;
    len--;
}
for (int i = 0; i < __BLANK_2__; i++) {
    char t = s[i];
    s[i] = s[__BLANK_3__];
    s[len - 1 - i] = t;
}`,
      blanks: [
        { accept: ["'\\n'"], width: 10 },
        { accept: ["'\\0'", '0'], width: 10 },
        { accept: ['len/2'], width: 10 },
        { accept: ['len-1-i'], width: 14 }
      ],
      hint: '反轉只需要走訪前半段 len / 2 次，否則交換兩次會變回原樣！',
      solutionHtml: "(1) <code>'\\n'</code>，(2) <code>'\\0'</code>，(3) <code>len / 2</code>，(4) <code>len - 1 - i</code>。",
      explain: '字串反轉迴圈上限必為 len/2，對應尾端索引為 len - 1 - i。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pool = [STATIC_LEVELS[3], STATIC_LEVELS[5], STATIC_LEVELS[7], STATIC_LEVELS[8], STATIC_LEVELS[9], STATIC_LEVELS[10], STATIC_LEVELS[12], STATIC_LEVELS[15]];
    return pool[(lv - 1) % pool.length]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'strcat_trace') return STATIC_LEVELS[3]();
    if (id === 'caesar') return STATIC_LEVELS[5]();
    if (id === 'palindrome') return STATIC_LEVELS[7]();
    if (id === 'mod11') return STATIC_LEVELS[8]();
    if (id === 'bsearch_str') return STATIC_LEVELS[9]();
    if (id === 'distinct_sort') return STATIC_LEVELS[10]();
    if (id === 'cpp_ss') return STATIC_LEVELS[12]();
    return STATIC_LEVELS[15]();
  }

  const TAGS = ['sizeof', 'fgets陷阱', 'strcat追蹤', 'strcmp', '凱撒解碼', 'atoi原理', '迴文雙指標', '大數11', '字串二分', '複合排序', 'C++string', 'stringstream', 'strncpy', '連續數字', '原地反轉'];

  window.StringModule = E.createModule({
    id: 'str',
    containerId: 'subject-str',
    title: 'Ch7 字元與字串處理（C 字串＆C++ string）',
    subtitle: '視覺化觀察 \\0 與 \\n 記憶體格，實戰凱撒密碼、迴文、大數 11 倍數與複合條件字串排序！',
    storageKey: 'cpp_prog_str_v1',
    worldNames: ['世界 1：字元與字串全攻略（Ch7）', '世界 2：字串極限強化'],
    levelTag: lv => TAGS[(lv - 1) % TAGS.length],
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });
})();
