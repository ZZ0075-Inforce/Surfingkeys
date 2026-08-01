// 用法：node .scratch/l10n-zh-tw-review/tools/validate-l10n.js
//
// 原本讀的是 session 暫存區裡的 zh-TW.json（譯文合併進 l10n.json 之前的原始
// 資料），那個路徑已經失效。改為直接讀 l10n.json 的 zh-TW 區塊，讓這支腳本
// 自足、隨倉庫保存。
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../../..');
const l10n = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/pages/l10n.json'), 'utf8'));
const tw = l10n['zh-TW'];
const cn = l10n['zh-CN'];

const GROUPS = ['Help', 'Mouse Click', 'Scroll Page / Element', 'Tabs', 'Page Navigation',
    'Sessions', 'Search selected with', 'Clipboard', 'Omnibar', 'Visual Mode', 'vim-like marks',
    'Settings', 'Chrome URLs', 'Proxy', 'Misc', 'Insert Mode', 'Lurk Mode', 'Regional Hints Mode'];

// 簡體「獨有」字：繁體不使用這些字形。繁簡通用的字（目、前、入、行、面、剪、出、示、窗、搜…）不得列入。
const SIMPLIFIED = [
    '为个们从国号图关闭开来时这进过还设备说输运选择题问对话确认删档级别当态',
    '复杂网络样标签页单双发变历练录终启机车轮软纸东间击挡换显视见书滚动贴链',
    '记条会执结错误请响应长内隐组织语译数据库项归带宽觉频闻顶层边无览键释载',
    '断编辑转议静优缩减计划术华处张总战扩扫护报权检独现环电画盘监码离种积称',
    '简类紧线经给续罗职联脑艺节药获营补装观触让讯许论访证词试询该详读课调谈',
    '谢负责货质购贵费资轴轻达远违连迟适递邮钟钮铁销锁锋锐门闪闲阅队阳阴阶际',
    '险随难顺须顾预领颗颜额风飞马验齐齿龙',
].join('');

let fail = 0;
const bad = (msg) => { console.log('  ✗ ' + msg); fail++; };

// 0. 清單自我檢查：不該包含繁簡通用字
console.log('[0] 簡體字清單自我檢查');
const SHARED_PROBE = '目前入行面剪出示窗搜果藏求制粘板口接光索代理言中文字元';
const leaked = [...SHARED_PROBE].filter(c => SIMPLIFIED.includes(c));
if (leaked.length) bad(`清單誤含繁簡通用字: ${leaked.join('')}`);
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
const BANNED = {
    '標籤頁': 'tab 應為「分頁」', '頁籤': 'tab 應為「分頁」',
    '滾動': 'scroll 應為「捲動」', '鏈接': 'link 應為「連結」',
    '光標': 'cursor 應為「游標」', '收藏夾': 'bookmark 應為「書籤」',
    '剪貼板': 'clipboard 應為「剪貼簿」', '可視模式': 'Visual Mode 應為「視覺模式」',
    '會話': 'session 應為「工作階段」', '條目': 'candidate 應為「候選項」',
    '搜索': 'search 應為「搜尋」', '單詞': 'word 應為「單字」',
};
let termHits = 0;
for (const k of twKeys) {
    for (const [b, why] of Object.entries(BANNED)) {
        if (tw[k].includes(b)) { bad(`「${b}」(${why}) 於 ${JSON.stringify(tw[k])}`); termHits++; }
    }
}
if (!termHits) console.log('  ✓ 未使用被排除的譯法');

console.log('\n' + (fail ? `✗ ${fail} 個問題` : '✓ 全部通過'));
process.exit(fail ? 1 : 0);
