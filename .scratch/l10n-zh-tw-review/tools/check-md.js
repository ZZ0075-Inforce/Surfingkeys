// 繁中 markdown 檢查：簡體字 + CONTEXT.md 的 _避免_ 用詞
//
// 用法：node .scratch/l10n-zh-tw-review/tools/check-md.js README.md CONTEXT.md ...
//
// 清單在 glossary.js，與 validate-l10n.js 共用——不要在這裡另外複製一份。
const fs = require('fs');
const { SIMPLIFIED, BANNED, selfCheck, isAllowed } = require('./glossary');

let fail = 0;
const bad = (m) => { console.log('  ✗ ' + m); fail++; };

console.log('[0] 簡體字清單自我檢查');
const leaked = selfCheck();
if (leaked) bad(`清單誤含繁簡通用字: ${leaked}`);
else console.log(`  ✓ 清單 ${new Set(SIMPLIFIED).size} 字，未誤含通用字`);

const simpSet = new Set(SIMPLIFIED);
for (const file of process.argv.slice(2)) {
    // 術語表本身就是定義禁用詞的地方，對它跑 BANNED 檢查必然全中——只查簡體字
    const isGlossary = /CONTEXT\.md$/.test(file);
    console.log(`\n=== ${file}${isGlossary ? '  (術語表：略過禁用詞檢查)' : ''} ===`);
    // 去掉 CR：git 在 Windows 會把工作區檔案正規化成 CRLF，殘留的 \r 會讓
    // 任何以 $ 收尾的規則配不到（ALLOW 的表格規則就這樣失效過一次）。
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    let hits = 0;
    let inFence = false;
    lines.forEach((line, i) => {
        // ``` 圍籬區塊裡是程式碼或引用的原始字串，不是譯文——與行內反引號同理。
        // 引用「錯誤的舊譯法 → 正確的新譯法」時一定會寫到禁用詞，那不該算違規。
        if (/^\s*```/.test(line)) { inFence = !inFence; return; }
        if (inFence) return;
        // `_避免_：` 開頭的行就是禁用詞清單本身，兩種檢查都不適用
        if (/^_避免_/.test(line.trim())) return;
        if (isAllowed(file, line)) return;
        const prose = line.replace(/`[^`]*`/g, '');   // 行內程式碼不算譯文
        const found = [...new Set([...prose].filter((c) => simpSet.has(c)))];
        if (found.length) { bad(`${file}:${i + 1} 簡體字 [${found.join('')}]  ${line.trim().slice(0, 70)}`); hits++; }
        if (isGlossary) return;
        for (const [b, why] of Object.entries(BANNED)) {
            if (prose.includes(b)) { bad(`${file}:${i + 1} 「${b}」(${why})  ${line.trim().slice(0, 60)}`); hits++; }
        }
    });
    if (!hits) console.log('  ✓ 通過');
}

console.log('\n' + (fail ? `✗ ${fail} 個問題` : '✓ 全部通過'));
process.exit(fail ? 1 : 0);
