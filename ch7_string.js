// =========================================================================
// 模式 2：Ch7 字元與字串處理（正課純紙筆實戰）
// 題型對齊教授考法：執行結果追蹤（含 mystery/strlen/strcat/fgets）、找錯改錯、
// 程式片段挖空填空、多選項複選、C++ string 觀念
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
    let sampleInput = 'Hi, Jo!';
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
    let palIn = 'we5 5ew';
    let big11In = '112233';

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
        if (k % 2 === 0) even += d; else odd += d;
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
            <div style="font-size:12.5px;">偶數位和 = ${even}，奇數位和 = ${odd}，差值 = ${diff}</div>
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
  // 動態題目產生器（Ch7 執行結果追蹤）
  // =========================================================================
  function makeStrFuncTracePuzzle(useExact) {
    const sets = useExact
      ? [{ s1: 'He', s2: 'She', s3: 'We', sep: ' & ' }]
      : [
          { s1: 'Cat', s2: 'Dog', s3: 'Pig', sep: ' + ' },
          { s1: 'NFU', s2: 'CSIE', s3: 'Lab', sep: '-' },
          { s1: 'Hi', s2: 'Bob', s3: 'Amy', sep: ' & ' }
        ];
    const pick = sets[Math.floor(Math.random() * sets.length)];
    const combined = pick.s1 + pick.sep + pick.s2;
    return {
      type: 'output-input',
      title: useExact ? '寫出執行結果：<string.h> 函式綜合追蹤（Ch7 講義 p.43 原題）' : '寫出執行結果：strlen / strcpy / strcat 追蹤',
      prompt: '追蹤下方程式依序執行 strlen、strcpy、strcat 後的 3 行輸出結果。',
      mockTitle: '執行結果追蹤：<string.h> 函式組合',
      mockPrompt: '寫出程式執行後依序印出的 3 行結果。',
      code:
`#include <stdio.h>
#include <string.h>
int main() {
    char s1[30] = "${pick.s1}", s2[30] = "${pick.s2}", s3[30] = "${pick.s3}";
    printf("%d\\n", (int)strlen(s2));
    printf("%s\\n", strcpy(s3, s2));
    printf("%s\\n", strcat(strcat(strcpy(s3, s1), "${pick.sep}"), s2));
    return 0;
}`,
      fields: [
        { label: '第 1 行輸出（strlen(s2)）', accept: [String(pick.s2.length)], mode: 'num', placeholder: '整數' },
        { label: '第 2 行輸出（strcpy(s3, s2)）', accept: [pick.s2], mode: 'output', placeholder: '字串' },
        { label: '第 3 行輸出（巢狀 strcpy/strcat 結果）', accept: [combined], mode: 'output', placeholder: '完整字串' }
      ],
      hint: 'strcpy(dest, src) 會覆寫 dest 並回傳 dest；strcat(dest, src) 會把 src 接到 dest 尾端並回傳 dest。',
      solutionHtml: `第 1 行：<code>${pick.s2.length}</code><br>第 2 行：<code>${E.escHtml(pick.s2)}</code><br>第 3 行：<code>${E.escHtml(combined)}</code>`,
      explain: '巢狀呼叫由最內層開始：先 strcpy(s3, s1) 把 s3 蓋成 s1，再串接分隔字串，最後再串接 s2！'
    };
  }

  function makeMysteryTracePuzzle(useExact) {
    const cases = useExact
      ? [
          ['Hello Ted', 'Hello Mark', '2'],
          ['Apple', 'Apple', '1'],
          ['Cat', 'Dog', '3']
        ]
      : [
          ['Data', 'Date', '3'],
          ['Test', 'Test', '1'],
          ['Zebra', 'Apple', '2']
        ];
    return {
      type: 'output-input',
      title: useExact ? '寫出執行結果：讀懂 mystery(s1, s2) 函式（Ch7 講義 p.44 原題）' : '寫出執行結果：自訂字串比對函式追蹤',
      prompt: '先閱讀函式 mystery 的程式邏輯，再寫出 main 中三次呼叫依序印出的三個整數。',
      mockTitle: '執行結果追蹤：mystery(s1, s2) 函式判讀',
      mockPrompt: '寫出 main() 三次呼叫 mystery() 依序印出的結果。',
      code:
`int mystery(char s1[], char s2[]) {
    int i = 0;
    while (s1[i] == s2[i] && s1[i] != '\\0')
        i++;
    if (s1[i] == '\\0' && s2[i] == '\\0') return 1;
    else if (s1[i] < s2[i]) return 3;
    else return 2;
}
int main() {
    printf("%d\\n", mystery("${cases[0][0]}", "${cases[0][1]}"));
    printf("%d\\n", mystery("${cases[1][0]}", "${cases[1][1]}"));
    printf("%d\\n", mystery("${cases[2][0]}", "${cases[2][1]}"));
    return 0;
}`,
      fields: [
        { label: `第 1 行輸出：mystery("${cases[0][0]}", "${cases[0][1]}")`, accept: [cases[0][2]], mode: 'num', placeholder: '1 / 2 / 3' },
        { label: `第 2 行輸出：mystery("${cases[1][0]}", "${cases[1][1]}")`, accept: [cases[1][2]], mode: 'num', placeholder: '1 / 2 / 3' },
        { label: `第 3 行輸出：mystery("${cases[2][0]}", "${cases[2][1]}")`, accept: [cases[2][2]], mode: 'num', placeholder: '1 / 2 / 3' }
      ],
      hint: 'mystery 的功能就是比較兩字串字典順序：相等回傳 1、s1 < s2 回傳 3、s1 > s2 回傳 2！',
      solutionHtml: `依序輸出：<code>${cases[0][2]}</code>、<code>${cases[1][2]}</code>、<code>${cases[2][2]}</code>。`,
      explain: 'Ch7 p.44 經典紙筆題：while 找到第一個不同的字元，再依 ASCII 大小決定回傳 1 (相等) / 3 (小於) / 2 (大於)。'
    };
  }

  // =========================================================================
  // 靜態精選關卡（Ch7 紙筆必考 15 關）
  // =========================================================================
  const STATIC_LEVELS = {
    1: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「正確」的敘述',
      title: 'C 字串結束字元、sizeof vs strlen 與中文佔位（7 選複選題）',
      prompt: '關於 C 語言字元陣列與字串處理，下列哪些敘述是「正確」的？（複選）',
      mockTitle: '複選題：C 字串記憶體與輸入觀念',
      mockPrompt: '請勾選所有正確的敘述（全對給分）。',
      options: [
        '宣告 char s[] = "Hi"; 則 sizeof(s) 為 3，strlen(s) 為 2',
        '宣告 char s[10] = "Hi"; 則 sizeof(s) 為 10，strlen(s) 為 2',
        '在 UTF-8 編碼下（每個中文字佔 3 bytes），char name[7]; 最多可存 2 個中文字',
        '宣告 char s[20]; 後，可以直接寫 s = "Hello"; 將字串存入 s',
        '判斷兩字元陣列 s1、s2 內容是否相同，不可寫 if (s1 == s2)，須用 strcmp(s1, s2) == 0',
        '使用 scanf("%s", s); 讀入字串時，陣列名稱 s 前面不需加 &，且遇到空白就會停止讀取',
        '若字串內容完全相同，strcmp(s1, s2) 會回傳 1'
      ],
      answers: [0, 1, 2, 4, 5],
      hint: '檢查兩大錯誤：(D) 字元陣列宣告後不能直接用 = 指定字串（須用 strcpy）；(G) strcmp 相等回傳 0 而非 1！',
      solutionHtml: '正確答案：<strong>A、B、C、E、F</strong>。<br>D 錯（應用 strcpy）；G 錯（strcmp 相等回傳 0）。',
      explain: 'Ch7 p.17–18 & p.64 必考觀念：sizeof 含 \\0 與整塊陣列空間，strlen 只計到 \\0 前；UTF-8 預留 1 byte 給 \\0 故 (7-1)/3 = 2 字。'
    }),

    2: () => ({
      type: 'output-input',
      title: '寫出執行結果：gets vs fgets 與 strlen 差異（Ch7 講義 p.57 原題）',
      prompt: '宣告 char a[10]; 假設使用者從鍵盤輸入 Hi, Jo! 後按下 Enter 鍵（共 7 個可見字元，含逗號與空白）。請寫出下列 3 格答案。',
      visualHtml: `<div style="font-size:12.5px;font-weight:800;color:#1e3a8a;text-align:center;">鍵盤輸入：<code>Hi, Jo!</code> + <code>Enter</code>（索引 0~6 分別為 H, i, ,, ␣, J, o, !）</div>`,
      code:
`char a[10];
// 情況 (1)
gets(a);
printf("%d\\n", (int)strlen(a));

// 情況 (2)
fgets(a, 10, stdin);
printf("%d\\n", (int)strlen(a));`,
      fields: [
        { label: '(1) 使用 gets(a) 後，strlen(a) 輸出為何？', accept: ['7'], mode: 'num', placeholder: '整數' },
        { label: '(2) 使用 fgets(a, 10, stdin) 後，strlen(a) 輸出為何？', accept: ['8'], mode: 'num', placeholder: '整數' },
        { label: '(3) 情況 (2) 中，陣列元素 a[7] 存放的是什麼字元？（寫跳脫字元如 \\n 或 \\0）', accept: ['\\n', "'\\n'"], mode: 'output', placeholder: '例如 \\n' }
      ],
      hint: 'gets 會捨棄換行符只留 7 字元 + \\0；fgets 會把 Enter 產生的 \\n 一併存進 a[7]，最後 a[8] 才放 \\0！',
      solutionHtml: '(1) <code>7</code>；(2) <code>8</code>；(3) <code>\\n</code>。',
      explain: 'Ch7 p.57–58 必考！使用 fgets 後常接 if (a[len-1] == \'\\n\') a[len-1] = \'\\0\'; 去除尾端換行。'
    }),

    3: () => makeStrFuncTracePuzzle(true),

    4: () => makeMysteryTracePuzzle(true),

    5: () => ({
      type: 'output-input',
      subkind: 'debug',
      title: '找錯改錯：字串不可直接用 = 複製與 == 比較（Ch7 講義 p.64）',
      prompt: '下方 C 程式想把 s1 複製給 s2 並比對兩字串內容是否相等，但有 2 處典型錯誤！請找出行號並寫出正確修正。',
      mockTitle: '找錯與改錯：C 字串複製與比較錯誤',
      mockPrompt: '找出 2 處字串操作錯誤的行號並寫出正確修正。',
      code:
`#include <stdio.h>
#include <string.h>
int main() {
    char s1[20] = "Hello", s2[20];
    s2 = s1;
    if (s1 == s2)
        printf("Same\\n");
    return 0;
}`,
      fields: [
        { label: '(1) 字串複製錯誤所在行號', accept: ['5'], mode: 'num', placeholder: '行號' },
        { label: '(2) 第 5 行應修正為？', accept: ['strcpy(s2, s1);', 'strcpy(s2, s1)'], mode: 'code', placeholder: '使用 <string.h> 函式' },
        { label: '(3) 字串內容比對錯誤所在行號', accept: ['6'], mode: 'num', placeholder: '行號' },
        { label: '(4) 第 6 行 if 條件式應修正為？（僅寫 if(...) 內條件或整行 if）', accept: ['strcmp(s1, s2) == 0', 'strcmp(s2, s1) == 0', 'if (strcmp(s1, s2) == 0)', 'if (strcmp(s2, s1) == 0)', '!strcmp(s1, s2)', 'if (!strcmp(s1, s2))'], mode: 'code', placeholder: '例如 strcmp(...) == 0' }
      ],
      hint: '字元陣列複製要用 strcpy(目標, 來源)；比對字串內容相等要用 strcmp(s1, s2) == 0。',
      solutionHtml: '(1) 第 <code>5</code> 行 → <code>strcpy(s2, s1);</code><br>(3) 第 <code>6</code> 行 → <code>if (strcmp(s1, s2) == 0)</code>',
      explain: '在 C 語言中 s1 與 s2 代表記憶體位址，s2 = s1 無法編譯，而 s1 == s2 只在比較兩個位址是否相同（必為假）！'
    }),

    6: () => ({
      type: 'code-blank',
      title: '程式填空：凱撒密文左移解碼 transfer（Ch7 講義 p.27 / 補救教學 p.16 原題）',
      prompt: '將大寫英文字母密文向前平移 3 格還原（D~Z 減 3；A~C 繞回 X~Z）。請補完空白。',
      mockTitle: '程式填空：凱撒密文解碼 transfer()',
      mockPrompt: '補完 transfer() 函式中字元平移解碼的三處空白。',
      code:
`void transfer(char a[]) {
    int i = 0;
    while (__BLANK_0__) {
        if (a[i] >= 'D' && a[i] <= 'Z')
            a[i] = __BLANK_1__;
        else if (a[i] >= 'A' && a[i] <= 'C')
            a[i] = __BLANK_2__;
        i++;
    }
}`,
      tokens: ["a[i] != '\\0'", 'a[i] - 3', 'a[i] + 23', 'a[i] + 3', 'a[i] - 23', "a[i] != '\\n'"],
      blanks: [
        { accept: ["a[i]!='\\0'", "a[i]!=0", "a[i]"], width: 15 },
        { accept: ['a[i]-3'], width: 12 },
        { accept: ['a[i]+23'], width: 12 }
      ],
      hint: '字串結束判斷 a[i] != \'\\0\'；D~Z 減 3；A(65) 變成 X(88) 是加 23（26 - 3 = 23）。',
      solutionHtml: '(1) <code>a[i] != \'\\0\'</code>，(2) <code>a[i] - 3</code>，(3) <code>a[i] + 23</code>。',
      explain: 'A~C 往左 3 格繞回字母表尾端 X~Z，ASCII 位移為 +23。'
    }),

    7: () => ({
      type: 'code-blank',
      title: '程式填空：組合絕對網址 fun（Ch7 講義 p.47 原題）',
      prompt: '傳入網址主目錄 b（如 "http://www.nfu.edu.tw"）與相對檔名 c（如 "index.html"），若 c 開頭不是 "http://" 則組合成完整網址存入 a。',
      code:
`void fun(char a[], char b[], char c[]) {
    if (strncmp(c, "http://", 7) == 0) {
        __BLANK_0__;
    } else {
        __BLANK_1__;
        __BLANK_2__;
        __BLANK_3__;
    }
}`,
      tokens: ['strcpy(a, c)', 'strcpy(a, b)', 'strcat(a, "/")', 'strcat(a, c)', 'strcat(b, c)', 'strcmp(a, c)'],
      blanks: [
        { accept: ['strcpy(a,c)'], width: 15 },
        { accept: ['strcpy(a,b)'], width: 15 },
        { accept: ['strcat(a,"/")'], width: 15 },
        { accept: ['strcat(a,c)'], width: 15 }
      ],
      hint: '若是絕對路徑直接把 c 複製到 a；否則先複製 b 到 a，再串接 "/" 與 c！',
      solutionHtml: '(1) <code>strcpy(a, c)</code>，(2) <code>strcpy(a, b)</code>，(3) <code>strcat(a, "/")</code>，(4) <code>strcat(a, c)</code>。',
      explain: 'Ch7 p.47 原題：善用 strncmp 比對前 7 字元，並用 strcpy + strcat 依序組合字串。'
    }),

    8: () => ({
      type: 'code-blank',
      title: '程式填空：雙指標迴文判斷 Palindrome（補救教學 p.25 原題）',
      prompt: '使用左右索引 i 與 j 由外往內比對字串 str 是否為迴文，補完三處關鍵空白。',
      mockTitle: '程式填空：雙指標迴文判斷',
      mockPrompt: '補完迴文判斷之右端起始位置、跳出條件與最終判定條件。',
      code:
`int i = 0, j = __BLANK_0__;
while (i < j) {
    if (__BLANK_1__) {
        break;
    }
    i++; j--;
}
if (__BLANK_2__) printf("Yes\\n");
else printf("No\\n");`,
      tokens: ['strlen(str) - 1', 'str[i] != str[j]', 'i >= j', 'strlen(str)', 'str[i] == str[j]', 'i < j'],
      blanks: [
        { accept: ['strlen(str)-1', 'length-1'], width: 17 },
        { accept: ['str[i]!=str[j]', 'str[j]!=str[i]'], width: 16 },
        { accept: ['i>=j', 'j<=i'], width: 10 }
      ],
      hint: '最後一個字元索引為 strlen(str) - 1；只要任一對不相等就 break；若能完整比完沒有提早跳出，結束時必滿足 i >= j！',
      solutionHtml: '(1) <code>strlen(str) - 1</code>，(2) <code>str[i] != str[j]</code>，(3) <code>i >= j</code>。',
      explain: '若未設 flag，只要在迴圈後檢查 i >= j 即可確認是否順利比對完成而無提早 break。'
    }),

    9: () => ({
      type: 'code-blank',
      title: '程式填空：CPE 10460 大數 11 倍數（補救教學 p.19 原題）',
      prompt: '讀入最多 1000 位正整數直到輸入 "0" 結束，補完多重輸入條件、字元轉數值與 11 倍數判斷式。',
      mockTitle: '程式填空：CPE 10460 You can say 11',
      mockPrompt: '補完大數 11 倍數判斷之讀入終止條件、字元轉整數與整除判斷式。',
      code:
`char data[1001];
while (scanf("%s", data) != EOF && __BLANK_0__) {
    int oddsum = 0, evensum = 0, i = 0;
    while (data[i] != '\\0') {
        int val = __BLANK_1__;
        if (i % 2 == 0) evensum += val;
        else oddsum += val;
        i++;
    }
    if (__BLANK_2__) printf("%s is a multiple of 11.\\n", data);
    else printf("%s is not a multiple of 11.\\n", data);
}`,
      tokens: ['strcmp(data, "0") != 0', "data[i] - '0'", '(oddsum - evensum) % 11 == 0', 'data != "0"', "data[i] + '0'"],
      blanks: [
        { accept: ['strcmp(data,"0")!=0', 'strcmp("0",data)!=0'], width: 22 },
        { accept: ["data[i]-'0'", 'data[i]-48'], width: 14 },
        { accept: ['(oddsum-evensum)%11==0', '(evensum-oddsum)%11==0', 'abs(oddsum-evensum)%11==0'], width: 25 }
      ],
      hint: '字串判斷不為 "0" 必須用 strcmp(data, "0") != 0；字元數字轉數值減去 \'0\'。',
      solutionHtml: '(1) <code>strcmp(data, "0") != 0</code>，(2) <code>data[i] - \'0\'</code>，(3) <code>(oddsum - evensum) % 11 == 0</code>。',
      explain: '奇數位和與偶數位和之差能被 11 整除（C 語言中負的 11 倍數取 % 11 同樣為 0），該數即為 11 的倍數。'
    }),

    10: () => ({
      type: 'code-blank',
      title: '程式填空：字數計算及單字搜尋（Ch7 講義 p.75 原題）',
      prompt: '先讀入欲搜尋單字 search，再持續讀入本文單字存入二維陣列 a，統計總字元數（不含空白）與目標單字出現次數。',
      code:
`char a[1000][51], search[51];
int i = 0, char_count = 0, word_count = 0, search_count = 0;
scanf("%s", search);
while (scanf("%s", a[word_count]) != EOF) {
    char_count += __BLANK_0__;
    word_count++;
}
for (i = 0; i < word_count; i++) {
    if (__BLANK_1__) search_count++;
}`,
      tokens: ['strlen(a[word_count])', 'strcmp(a[i], search) == 0', 'sizeof(a[word_count])', 'a[i] == search'],
      blanks: [
        { accept: ['strlen(a[word_count])'], width: 22 },
        { accept: ['strcmp(a[i],search)==0', 'strcmp(search,a[i])==0'], width: 24 }
      ],
      hint: '每個單字不含空白的長度用 strlen(a[word_count])；比對是否與 search 相同用 strcmp == 0。',
      solutionHtml: '(1) <code>strlen(a[word_count])</code>，(2) <code>strcmp(a[i], search) == 0</code>。',
      explain: '用 scanf("%s") 逐詞讀入自動跳過空白，每個詞的長度累加即不含空白總字元數！'
    }),

    11: () => ({
      type: 'code-blank',
      title: '程式填空：二維字元陣列排序與二分搜尋（補救教學 p.30–32 原題）',
      prompt: '補完二維字串陣列二分搜尋函式 bs 中的條件式與主程式呼叫寫法。',
      mockTitle: '程式填空：二維字串二分搜尋 bs()',
      mockPrompt: '已知 a[12][40] 已由小到大排好字典序，補完字串二分搜尋函式的 4 處空白。',
      code:
`int bs(char a[12][40], int n, char key[]) {
    int left = 0, right = n - 1;
    while (__BLANK_0__) {
        int mid = (left + right) / 2;
        if (__BLANK_1__) return mid;
        else if (__BLANK_2__) right = mid - 1;
        else left = mid + 1;
    }
    return -1;
}
// 主程式中呼叫搜尋 key：
int pos = __BLANK_3__;`,
      tokens: ['left <= right', 'strcmp(a[mid], key) == 0', 'strcmp(a[mid], key) > 0', 'bs(zodiac, 12, key)', 'a[mid] == key', 'strcmp(a[mid], key) < 0'],
      blanks: [
        { accept: ['left<=right', 'right>=left'], width: 15 },
        { accept: ['strcmp(a[mid],key)==0', 'strcmp(key,a[mid])==0'], width: 24 },
        { accept: ['strcmp(a[mid],key)>0', 'strcmp(key,a[mid])<0'], width: 24 },
        { accept: ['bs(zodiac,12,key)', 'bs(a,12,key)'], width: 20 }
      ],
      hint: '字串已遞增排序：當 a[mid] 比 key 大（strcmp(a[mid], key) > 0）代表 key 在左半邊，故 right = mid - 1！',
      solutionHtml: '(1) <code>left <= right</code>，(2) <code>strcmp(a[mid], key) == 0</code>，(3) <code>strcmp(a[mid], key) > 0</code>，(4) <code>bs(zodiac, 12, key)</code>。',
      explain: '字串二分搜尋把數值比較 == / > 全部換成 strcmp(a[mid], key) == 0 與 > 0，其餘邏輯完全一致。'
    }),

    12: () => ({
      type: 'code-blank',
      title: '程式填空：相異字串雙條件排序（補救教學 p.35 原題）',
      prompt: '依出現次數 count 由高到低排序；若次數相同則按字典序由小到大（字串小者在前）。請補完交換條件與字串交換敘述。',
      mockTitle: '程式填空：相異字串雙條件排序',
      mockPrompt: '依 count 遞減、同次數時字典序遞增，補完 if 條件與 strcpy 交換。',
      code:
`for (int i = 0; i < n; i++) {
    for (int j = i + 1; j < n; j++) {
        if (__BLANK_0__ || (__BLANK_1__ && __BLANK_2__)) {
            strcpy(temp, str[i]);
            __BLANK_3__;
            strcpy(str[j], temp);
            int tv = count[i]; count[i] = count[j]; count[j] = tv;
        }
    }
}`,
      tokens: ['count[i] < count[j]', 'count[i] == count[j]', 'strcmp(str[i], str[j]) > 0', 'strcpy(str[i], str[j])', 'count[i] > count[j]', 'strcmp(str[i], str[j]) < 0'],
      blanks: [
        { accept: ['count[i]<count[j]', 'count[j]>count[i]'], width: 20 },
        { accept: ['count[i]==count[j]', 'count[j]==count[i]'], width: 20 },
        { accept: ['strcmp(str[i],str[j])>0', 'strcmp(str[j],str[i])<0'], width: 25 },
        { accept: ['strcpy(str[i],str[j])'], width: 22 }
      ],
      hint: '次數由高到低：若前面 count[i] < 後面 count[j] 就要交換；若平手且 str[i] 字典序大於 str[j]（> 0）也要交換！',
      solutionHtml: '(1) <code>count[i] < count[j]</code>，(2) <code>count[i] == count[j]</code>，(3) <code>strcmp(str[i], str[j]) > 0</code>，(4) <code>strcpy(str[i], str[j])</code>。',
      explain: '補救教學壓軸雙條件排序：頻率降冪（<）＋ 字典序升冪（strcmp > 0），且 str 與 count 陣列必須同步交換！'
    }),

    13: () => ({
      type: 'output-input',
      title: '寫出執行結果：C++ string 類別 find / substr / length（Ch7 講義 p.98 & p.107）',
      prompt: '追蹤下方 C++ 程式（索引皆從 0 起算），寫出印出的 3 行結果。',
      code:
`#include <iostream>
#include <string>
using namespace std;
int main() {
    string s = "While the grass grows";
    cout << s.find("the") << endl;
    cout << s.substr(6, 3) << endl;
    cout << s.length() << endl;
    return 0;
}`,
      fields: [
        { label: '第 1 行輸出：s.find("the")', accept: ['6'], mode: 'num', placeholder: '整數索引' },
        { label: '第 2 行輸出：s.substr(6, 3)', accept: ['the'], mode: 'output', placeholder: '子字串' },
        { label: '第 3 行輸出：s.length()', accept: ['21'], mode: 'num', placeholder: '整數長度' }
      ],
      hint: 'W(0)h(1)i(2)l(3)e(4)␣(5)t(6)h(7)e(8)...；substr(pos, len) 第 2 個參數是「長度」而非結束索引；含空白總共 21 字元。',
      solutionHtml: '第 1 行：<code>6</code>；第 2 行：<code>the</code>；第 3 行：<code>21</code>。',
      explain: 'C++ string 索引從 0 起算，substr(6, 3) 代表從索引 6 開始取 3 個字元，即 "the"。'
    }),

    14: () => ({
      type: 'multi-choice',
      multiBadge: '請勾選所有「合法且正確」的敘述',
      title: 'C 字元陣列 vs C++ string 語法觀念（6 選複選題，Ch7 講義 p.94–103）',
      prompt: '在 C++ 程式中（已引入 <string> 與 using namespace std;），下列哪些敘述是「合法且正確」的？（複選）',
      mockTitle: '複選題：C++ string 與字元陣列轉換規則',
      mockPrompt: '請勾選所有合法且正確的 C++ string 敘述。',
      options: [
        'string s1 = "Hi", s2 = "C++"; 可以直接寫 string s3 = s1 + " " + s2;',
        '已知 char cstr[] = "justin"; string name; 寫 name = cstr; 是合法的',
        '已知 char cstr[20]; string name = "justin"; 寫 cstr = name; 是合法的',
        '先用 cin >> num; 再接 getline(cin, s); 前，須先寫 cin.get() 或 (cin >> num).get() 吃掉換行符',
        'cin >> s 可以讀取包含空白的整行字串',
        'string 物件可以用 s[i] 存取第 i 個字元，且用 s.length() 或 s.size() 取得長度'
      ],
      answers: [0, 1, 3, 5],
      hint: '檢查 Ch7 p.96 紅字警告：C 字串可指定給 string（name = cstr OK），但 string 不可直接指定給 char[]（cstr = name ERROR）！且 cin >> s 遇空白就停。',
      solutionHtml: '正確答案：<strong>A、B、D、F</strong>。<br>C 錯（不可將 string 直接指定給 char 陣列）；E 錯（讀含空白整行需用 getline(cin, s)）。',
      explain: 'C++ string 支援 =、+、+=、== 與 []，混用 cin >> 與 getline 時一定要清掉緩衝區殘留的換行符號。'
    }),

    15: () => ({
      type: 'code-blank',
      title: '程式填空：C++ stringstream 逗號切割 Token（Ch7 講義 p.109 原題）',
      prompt: '使用 stringstream 搭配 getline，以逗號 \',\' 作為分隔符切割字串存入 file 陣列。',
      mockTitle: '程式填空：C++ stringstream 切割字串',
      mockPrompt: '補完 stringstream 宣告與以逗號為分隔字元的 getline 迴圈。',
      code:
`#include <sstream>
#include <string>
string str = "apple,banana,orange";
__BLANK_0__ ss(str);
string file[40];
int cnt = 0;
while (__BLANK_1__(ss, file[cnt], __BLANK_2__)) {
    cnt++;
}`,
      tokens: ['stringstream', 'getline', "','", 'cin', '","', 'ifstream'],
      blanks: [
        { accept: ['stringstream'], width: 15 },
        { accept: ['getline'], width: 11 },
        { accept: ["','"], width: 8 }
      ],
      hint: '需使用 stringstream ss(str)，getline 的第三個參數為「字元」分隔符 \',\'（單引號）。',
      solutionHtml: '(1) <code>stringstream</code>，(2) <code>getline</code>，(3) <code>\',\'</code>。',
      explain: 'Ch7 p.109 經典寫法：getline(ss, target, delim) 的第三個參數必須是 char 型別單引號字元。'
    })
  };

  function generateLevel(lv) {
    if (STATIC_LEVELS[lv]) return STATIC_LEVELS[lv]();
    const pick = lv % 5;
    if (pick === 0) return makeStrFuncTracePuzzle(false);
    if (pick === 1) return makeMysteryTracePuzzle(false);
    if (pick === 2) return STATIC_LEVELS[12]();
    if (pick === 3) return STATIC_LEVELS[14]();
    return STATIC_LEVELS[5]();
  }

  function getMockPuzzle(spec) {
    const id = spec && spec.id;
    if (id === 'str_multi') return STATIC_LEVELS[1]();
    if (id === 'strcat_trace') return makeStrFuncTracePuzzle(false);
    if (id === 'mystery_trace') return makeMysteryTracePuzzle(false);
    if (id === 'str_debug') return STATIC_LEVELS[5]();
    if (id === 'caesar') return STATIC_LEVELS[6]();
    if (id === 'palindrome') return STATIC_LEVELS[8]();
    if (id === 'mod11') return STATIC_LEVELS[9]();
    if (id === 'bsearch_str') return STATIC_LEVELS[11]();
    if (id === 'distinct_sort') return STATIC_LEVELS[12]();
    if (id === 'cpp_multi') return STATIC_LEVELS[14]();
    if (id === 'cpp_ss') return STATIC_LEVELS[15]();
    return STATIC_LEVELS[2]();
  }

  function levelTag(lv) {
    const tags = {
      1: '7選複選', 2: '輸出追蹤', 3: '輸出追蹤', 4: 'mystery', 5: '找錯改錯',
      6: '程式填空', 7: '網址填空', 8: '迴文填空', 9: '大數11', 10: '字數搜尋',
      11: '字串二分', 12: '雙條件排', 13: 'C++輸出', 14: '6選複選', 15: 'sstream'
    };
    return tags[lv] || '紙筆綜合';
  }

  const mod = E.createModule({
    id: 'str',
    containerId: 'subject-str',
    title: 'Ch7 字元與字串處理（正課純紙筆）',
    subtitle: '對齊教授真實紙筆考法：strlen/strcat/mystery 執行結果追蹤、字串改錯、講義填空與 6～7 選項複選',
    storageKey: 'cpp_prog_str_v1',
    worldNames: [
      '世界 1：Ch7 字元與字串紙筆精選（15 關）',
      '世界 2：Ch7 無限變體實戰演練'
    ],
    levelTag,
    buildSandbox,
    generateLevel,
    getMockPuzzle
  });

  window.StringModule = mod;
})();
