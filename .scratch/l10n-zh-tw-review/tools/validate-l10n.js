// 用法：node .scratch/l10n-zh-tw-review/tools/validate-l10n.js
//
// 原本讀的是 session 暫存區裡的 zh-TW.json（譯文合併進 l10n.json 之前的原始
// 資料），那個路徑已經失效。改為直接讀 l10n.json 的 zh-TW 區塊，讓這支腳本
// 自足、隨倉庫保存。
const fs = require('fs');
const path = require('path');
const { SIMPLIFIED, BANNED, selfCheck } = require('./glossary');

const ROOT = path.resolve(__dirname, '../../..');
const l10n = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/pages/l10n.json'), 'utf8'));
const tw = l10n['zh-TW'];
const cn = l10n['zh-CN'];

const GROUPS = ['Help', 'Mouse Click', 'Scroll Page / Element', 'Tabs', 'Page Navigation',
    'Sessions', 'Search selected with', 'Clipboard', 'Omnibar', 'Visual Mode', 'vim-like marks',
    'Settings', 'Chrome URLs', 'Proxy', 'Misc', 'Insert Mode', 'Lurk Mode', 'Regional Hints Mode'];

let fail = 0;
const bad = (msg) => { console.log('  ✗ ' + msg); fail++; };

// 0. 清單自我檢查：不該包含繁簡通用字
console.log('[0] 簡體字清單自我檢查');
const leaked = selfCheck();
if (leaked) bad(`清單誤含繁簡通用字: ${leaked}`);
else console.log(`  ✓ 清單 ${new Set(SIMPLIFIED).size} 字，未誤含通用字`);

// 1. 覆蓋率
const cnKeys = Object.keys(cn), twKeys = Object.keys(tw);
console.log(`\n[1] 覆蓋率  zh-CN ${cnKeys.length} 條 / zh-TW ${twKeys.length} 條`);
const missing = cnKeys.filter(k => !(k in tw));
missing.forEach(k => bad(`zh-TW 缺少 key: ${JSON.stringify(k)}`));
const extra = twKeys.filter(k => !(k in cn));
console.log(`    額外新增 ${extra.length} 條: ${extra.join(' | ')}`);
if (!missing.length) console.log('  ✓ zh-CN 的 key 全數覆蓋');

// 2. feature group 標題
console.log('\n[2] 18 個 feature group 標題');
const missingGroups = GROUPS.filter(g => !(g in tw));
missingGroups.forEach(g => bad(`缺少 group 標題: ${g}`));
if (!missingGroups.length) console.log('  ✓ 18 個全數存在');

// 3. 佔位符
console.log('\n[3] {N} 佔位符保留');
for (const k of twKeys) {
    const a = (k.match(/\{\d\}/g) || []).sort().join(',');
    const b = (tw[k].match(/\{\d\}/g) || []).sort().join(',');
    if (a !== b) bad(`佔位符不符 ${JSON.stringify(k)} → ${JSON.stringify(tw[k])}`);
    else if (a) console.log(`  ✓ ${JSON.stringify(k)} → ${JSON.stringify(tw[k])}`);
}

// 4. 簡體字
console.log('\n[4] 簡體字掃描');
const simpSet = new Set(SIMPLIFIED);
let hits = 0;
for (const k of twKeys) {
    const found = [...new Set([...tw[k]].filter(c => simpSet.has(c)))];
    if (found.length) { bad(`簡體字 [${found.join('')}] 於 ${JSON.stringify(tw[k])}`); hits++; }
}
if (!hits) console.log('  ✓ 未偵測到簡體字');

// 5. 漏翻
console.log('\n[5] 值與 key 相同');
const INTENTIONAL = new Set(['Omnibar', 'Proxy', 'Show me the money']);
twKeys.filter(k => tw[k] === k && !INTENTIONAL.has(k))
    .forEach(k => bad(`可能漏翻: ${JSON.stringify(k)}`));
console.log(`    刻意保留原文: ${[...INTENTIONAL].join(' | ')}`);

// 6. 術語一致性
console.log('\n[6] 術語一致性（CONTEXT.md 的 _避免_ 用詞）');
let termHits = 0;
for (const k of twKeys) {
    for (const [b, why] of Object.entries(BANNED)) {
        if (tw[k].includes(b)) { bad(`「${b}」(${why}) 於 ${JSON.stringify(tw[k])}`); termHits++; }
    }
}
if (!termHits) console.log('  ✓ 未使用被排除的譯法');

console.log('\n' + (fail ? `✗ ${fail} 個問題` : '✓ 全部通過'));
process.exit(fail ? 1 : 0);
