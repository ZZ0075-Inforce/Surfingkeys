// 繁中 markdown 檢查：簡體字 + CONTEXT.md 的 _避免_ 用詞
// 簡體字清單沿用上個 session 的 validate.js，含 [0] 自我檢查防假警報——不要拆掉。
const fs = require('fs');

const SIMPLIFIED = [
    '为个们从国号图关闭开来时这进过还设备说输运选择题问对话确认删档级别当态',
    '复杂网络样标签页单双发变历练录终启机车轮软纸东间击挡换显视见书滚动贴链',
    '记条会执结错误请响应长内隐组织语译数据库项归带宽觉频闻顶层边无览键释载',
    '断编辑转议静优缩减计划术华处张总战扩扫护报权检独现环电画盘监码离种积称',
    '简类紧线经给续罗职联脑艺节药获营补装观触让讯许论访证词试询该详读课调谈',
    '谢负责货质购贵费资轴轻达远违连迟适递邮钟钮铁销锁锋锐门闪闲阅队阳阴阶际',
    '险随难顺须顾预领颗颜额风飞马验齐齿龙',
].join('');

const BANNED = {
    '標籤頁': 'tab → 分頁', '頁籤': 'tab → 分頁',
    '滾動': 'scroll → 捲動', '鏈接': 'link → 連結', '鏈結': 'link → 連結',
    '光標': 'cursor → 游標', '收藏夾': 'bookmark → 書籤',
    '剪貼板': 'clipboard → 剪貼簿', '可視模式': 'Visual Mode → 視覺模式',
    '會話': 'session → 工作階段', '條目': 'candidate → 候選項',
    '搜索': 'search → 搜尋', '單詞': 'word → 單字', '字符': 'char → 字元',
    '正則表達式': 'regex → 正規表示式', '黑名單': 'blocklist → 封鎖清單',
    '超時': 'timeout → 逾時', '輸入欄位': 'input → 輸入框',
    '框架': 'frame → 頁框', '按鍵提示': 'hints → 提示標籤 / rich hints 保留原文',
    '表情符號': 'emoji 保留原文', '文字轉語音': 'TTS 保留原文',
    '摩擦力': 'friction → 阻尼', '步長': 'step size → 步進量',
};

let fail = 0;
const bad = (m) => { console.log('  ✗ ' + m); fail++; };

console.log('[0] 簡體字清單自我檢查');
const PROBE = '目前入行面剪出示窗搜果藏求制粘板口接光索代理言中文字元後里干';
const leaked = [...PROBE].filter(c => SIMPLIFIED.includes(c));
if (leaked.length) bad(`清單誤含繁簡通用字: ${leaked.join('')}`);
else console.log(`  ✓ 清單 ${new Set(SIMPLIFIED).size} 字，未誤含通用字`);

// 刻意保留的例外：這些行必須引用簡體原文才說得清楚
const ALLOW = [
    /上游简中譯本/,        // CONTEXT.md：說明上游简中譯本在哪兩個詞之間搖擺
    /禁止簡體字（/,        // CLAUDE.md：定義哪些字是禁用的簡體字，本身必須列出它們
];

const simpSet = new Set(SIMPLIFIED);
for (const file of process.argv.slice(2)) {
    // 術語表本身就是定義禁用詞的地方，對它跑 BANNED 檢查必然全中——只查簡體字
    const isGlossary = /CONTEXT\.md$/.test(file);
    console.log(`\n=== ${file}${isGlossary ? '  (術語表：略過禁用詞檢查)' : ''} ===`);
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    let hits = 0;
    lines.forEach((line, i) => {
        // `_避免_：` 開頭的行就是禁用詞清單本身，兩種檢查都不適用
        if (/^_避免_/.test(line.trim())) return;
        if (ALLOW.some(re => re.test(line))) return;
        const prose = line.replace(/`[^`]*`/g, '');   // 行內程式碼不算譯文
        const found = [...new Set([...prose].filter(c => simpSet.has(c)))];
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
