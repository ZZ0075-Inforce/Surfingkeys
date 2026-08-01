/**
 * README.md 的 settings 屬性清單是手工維護的鏡像，預設值散落在
 * runtime.js 與 background/start.js 兩個物件裡，沒有機制保證同步。
 *
 * 上游那份表格在本 fork 接手時已經漂移了 5 條（richHintsForKeystroke
 * 寫 500 實為 1000、omnibarSuggestion 寫 false 實為 true，以及三個正規
 * 表示式），另有 6 個設定從未被記載。這組測試就是為了不再發生第二次。
 *
 * 只比對「預設值」——說明文字的漂移抓不到，那需要人看。
 * 決策背景見 docs/adr/0003-readme-as-minimal-fork-pointer.md。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/**
 * runtime.conf 裡不是使用者設定、而是執行期暫存的欄位，不列入文件。
 * 加東西進這份清單前先確認它真的不該被記載。
 */
const INTERNAL = new Set([
    'lastKeys',          // 目前按到一半的按鍵序列
    'lastQuery',         // 上次的搜尋字串
    'omnibarTabsQuery',  // Omnibar 分頁查詢的暫存狀態
    'pageUrlRegex',      // 執行期由其他設定推導
    'experiment',        // 定義後沒有任何讀取處，死設定
    'llm',               // background 的 LLM 供應商設定，結構化物件，由設定頁管理
]);

/**
 * 真實存在、但不經 conf 預設值那條路的設定。值為「該設定在原始碼裡的引用點」，
 * 測試會驗證那個引用確實還在——否則這份例外清單會變成死設定的藏身處。
 */
const NO_CONF_DEFAULT = {
    // frontend.js 直接讀 userSettings.theme 套用，沒有預設值（未設定即 undefined）
    theme: { file: 'src/content_scripts/ui/frontend.js', needle: "'theme' in message.userSettings" },
};

/** 從物件字面量文字裡抽出 `名稱: 值,` */
function parseDefaults(src, startMarker, endMarker) {
    const from = src.indexOf(startMarker);
    expect(from).toBeGreaterThan(-1);
    const block = src.slice(from + startMarker.length, src.indexOf(endMarker, from));
    const out = new Map();
    for (const m of block.matchAll(/^\s+([A-Za-z_$][\w$]*):\s*(.+?),?\s*$/gm)) {
        out.set(m[1], m[2].replace(/,$/, '').trim());
    }
    return out;
}

/** 兩邊的值都正規化後才比對：反引號、markdown 的跳脫豎線、引號、空白都不算差異 */
function normalize(v) {
    return String(v)
        .replace(/^`|`$/g, '')
        .replace(/\\\|/g, '|')
        .replace(/["'`]/g, '')
        .replace(/\s+/g, '')
        .toLowerCase();
}

function documentedSettings() {
    const out = new Map();
    for (const line of read('README.md').split('\n')) {
        if (!/^\|\s*settings\./.test(line)) continue;
        // 只在「沒有被反斜線跳脫」的豎線切開——正規表示式的預設值裡本來就有 \|
        const cells = line.split(/(?<!\\)\|/);
        out.set(cells[1].trim().replace(/^settings\./, ''), cells[2].trim());
    }
    return out;
}

function actualSettings() {
    const merged = new Map([
        ...parseDefaults(read('src/content_scripts/common/runtime.js'), 'conf: {', '}, _handlers'),
        ...parseDefaults(read('src/background/start.js'), 'var conf = {', '};'),
    ]);
    for (const name of INTERNAL) merged.delete(name);
    return merged;
}

describe('README 的 settings 清單與原始碼一致', () => {
    const documented = documentedSettings();
    const actual = actualSettings();

    it('README 表格解析得出設定（防止表格格式改動讓測試靜默通過）', () => {
        expect(documented.size).toBeGreaterThan(50);
        expect(actual.size).toBeGreaterThan(50);
    });

    it('README 記載的每個設定都存在於原始碼', () => {
        const ghosts = [...documented.keys()]
            .filter((n) => !actual.has(n) && !(n in NO_CONF_DEFAULT));
        expect(ghosts).toEqual([]);
    });

    it.each(Object.entries(NO_CONF_DEFAULT))(
        'settings.%s 雖然沒有 conf 預設值，但在原始碼裡仍被引用',
        (name, { file, needle }) => {
            expect(read(file)).toContain(needle);
        }
    );

    it('原始碼的每個使用者設定都被 README 記載', () => {
        const missing = [...actual.keys()].filter((n) => !documented.has(n));
        expect(missing).toEqual([]);
    });

    it.each([...documentedSettings()].filter(([n]) => actualSettings().has(n)))(
        'settings.%s 的預設值與原始碼相符',
        (name, documentedValue) => {
            expect(normalize(documentedValue)).toBe(normalize(actualSettings().get(name)));
        }
    );
});
