# Surfingkeys（繁體中文化 fork）

## 這個 fork 的目的

上游是 [brookhong/Surfingkeys](https://github.com/brookhong/Surfingkeys)——提供 Vim 風格鍵盤操作的 Chrome / Firefox 擴充套件。這個 fork（`ZZ0075-Inforce/Surfingkeys`）主要做兩件事：

1. **繁體中文化**——介面文案與說明文件改為繁體中文（台灣用語）
2. **精簡**——移除自己用不到的功能

上游的一般功能開發、bug 修復不是這裡的重點；除非跟上面兩項有關，否則不主動接。

## 繁體中文化怎麼做

### 介面字串

字串表在 `src/pages/l10n.json`，頂層以語言標籤分組，目前有 `zh-CN`、`ru-RU`、`ko-Kr`，以及本 fork 新增的 `zh-TW` 區塊（253 條，附加在檔尾）。

查表邏輯在 `src/content_scripts/common/utils.js:772` 的 `initL10n()`，三件事要記得：

- **key 是英文原字串**，value 是譯文；查不到就原樣回傳英文，所以可以逐步翻譯，不必一次補齊
- 語言由 `runtime.conf.language || navigator.language` 決定，**精確比對**——`zh-TW` 不會 fallback 到 `zh-CN`，必須自己開一個完整區塊
- `en-US` 會直接短路，根本不載入字串表

### 說明文件

`README.md` 已重寫為繁中的 fork 說明——**極簡，只放一句話結論加指標**，不重複上游的功能說明（那些在 `?` 說明 popover 裡，已繁中化）。`README_CN.md` 已刪除。決策理由見 [ADR-0003](./docs/adr/0003-readme-as-minimal-fork-pointer.md)。

README 唯一保留的實質內容是 **`settings` 屬性清單（59 條）**——產品內查不到，`docs/API.md` 也不含它。那份表格是手工鏡像，靠 `tests/docs/settings-doc.test.js` 防止再次漂移。

### 用語規則

- 禁止簡體字（几→幾、启→啟、终→終、纸→紙、号→號⋯⋯）
- 台灣慣用譯名：軟體／程式／檔案／函式／變數／相依套件／部署／雲端
- 程式碼、檔名、套件名、英文專有名詞保留原文
- 避免英文直譯語序

## 與上游的關係

上游掛在 `upstream` remote（`brookhong/Surfingkeys`），`origin` 是本 fork。追上游更新：

```powershell
git fetch upstream
git log --oneline HEAD..upstream/master    # 先看有什麼
```

以下檔案**已知會與上游分歧**。從上游 merge 時，這些檔案出現衝突是預期內的；其他檔案出現衝突就要當心，代表改動溢出了。

| 檔案 | 分歧原因 |
| --- | --- |
| `src/pages/l10n.json` | 新增 `zh-TW` 區塊（253 條）。**純附加**在檔尾，zh-CN／ru-RU／ko-Kr 未動，上游更新那些語言不會衝突 |
| `src/pages/options.html` | 設定頁介面繁中化；移除捐款區塊與失效的問題回報連結 |
| `src/content_scripts/options.js` | 介面字串繁中化；移除已刪除的 `#donationDiv` 參照；重設確認改用 `dataset` 旗標而非比對顯示文字；`basicMappings` 白名單補上 `ZZ`／`ZR`、移除 `ob` |
| `src/content_scripts/common/utils.js` | `reportIssue()` 改為就地顯示錯誤細節，不再連向上游 issue 表單 |
| `src/pages/popup.html` / `popup.js` | 工具列 popup 繁中化；移除問題回報入口，以及隨之失效的 `String.prototype.format` |
| `src/pages/start.html` / `src/content_scripts/start.js` | 新分頁繁中化；「顯示完整快速鍵列表」改用 `a[href="#full-list"]` 選取，不再依賴 `marked` 從標題文字 slugify 出來的 id |
| `src/content_scripts/common/default.js` | 移除百度搜尋別名（連帶移除 `ob`／`sb`／`sob`／`sB`／`soB`） |
| `src/content_scripts/ui/frontend.js` | usage popover 的「更多說明」連結改指本 fork |
| `src/background/start.js` | 移除 `setUninstallURL`；`onInstalled` 內的 `chrome.userScripts` 加上可用性防護 |
| `README.md` | **整份重寫**為繁中的極簡 fork 說明（703 → 148 行）。與上游幾乎沒有共同內容，merge 時直接取本地版 |
| `README_CN.md` | **已刪除**。上游改動它會產生 delete/modify 衝突，一律選擇刪除 |
| `.github/` 整個目錄 | **已刪除**：`FUNDING.yml`（與移除捐款區塊同源）、`ISSUE_TEMPLATE/bug_report.md`（Issues 已關閉）、`workflows/nodejs.yml`（跑 Node 12／14，一直是失敗的）、`workflows/stale.yml`（每天空轉）|
| `config/jest/testServer.js` | `spawn` 加 `shell: true`，否則 Windows 找不到 `npm.cmd` |
| `config/jest/afterEnv.js` | 補 `TextEncoder`／`TextDecoder` 全域（jsdom 沒有，`aws4fetch` 載入時需要） |
| `tests/content_scripts/common/normal.test.js` | mock 補上 `chrome.runtime.getURL`（`insert.js` 呼叫的是它） |
| `config/webpack.config.js` | `manifest.key` 從「只在 development」改為 dev／prod 都帶，兩台機器的 extension ID 才一致 |
| `package.json` | 三個上游建置缺陷的修復，另外 `build:doc` 輸出檔名由 `docs/api.md` 改成 `docs/API.md`（與實際檔名一致），見下 |

刻意**保留**指向上游的連結：`start.html` 的 FAQ 與 `front.js` 的 Register-inline-query（都指向上游 wiki），以及 `README.md` 裡指向上游完整功能說明的那一條——本 fork 不會重寫那些內容，移除等於自斷文件。

### package.json 的三個修復

上游把 `package-lock.json` 加進 `.gitignore`，相依版本會漂移，導致乾淨環境下 build 與 test 直接失敗：

1. `config/webpack.config.js` require 了 `terser-webpack-plugin` 卻沒宣告。webpack 5.109 起不再附帶它 → 補進 devDependencies
2. `@types/node` 是傳遞相依，會解析到需要 TypeScript 5.x 的版本，而專案是 TS 4.9 → 釘在 `^18`。不升 TypeScript 是因為 ts-jest 27 只支援 TS 4.x
3. `@babel/plugin-transform-runtime` 有宣告，但它的執行期夥伴 `@babel/runtime` 沒有（Babel 官方要求自己裝）→ 補進 **dependencies**（不是 dev，轉譯後的程式碼會 import 它）。少了它 `npm test` 在 globalSetup 就整個掛掉，一個測試都跑不到

## 常用指令

- `npm test` — 跑 jest。**目前 133 通過、1 失敗、1 todo**。唯一的失敗是 `markdown.test.js` 的 hints 那條，上游既有、已確認與本 fork 無關，診斷記在 `.scratch/fork-housekeeping/issues/04`。改動後要看的是這個數字有沒有變差
- `npm run build:dev` / `npm run build:prod` — webpack 打包到 `dist/<mode>/<browser>/`
- `npm run build:doc` — 從 JSDoc 產生 `docs/API.md`。**不提交重新產生的 API.md**：新版 documentation 套件會整份重排（內容相同、順序不同），上游改 API.md 必衝突；`docs/API.md` 維持上游版

`npm run build` 在 Windows 會失敗——它第一步跑 `npm run clean`（`rm -rf dist/*`），npm 走 cmd.exe 沒有 `rm`。用 `build:dev` / `build:prod`。

## 安裝與更新

**已選定「載入未封裝」，兩台機器**：

- **開發機**——從原始碼建置。`git pull` → `npm run build:dev` → `chrome://extensions` 按重新載入 → **再重新整理網頁**（content script 是頁面載入時注入的）
- **第二台**——下載 GitHub Release 的 `sk.zip` 解壓後載入未封裝，不裝 node/npm

設定靠 `chrome.storage.sync` 自動同步，**前提是 extension ID 相同**——所以 `manifest.key` 在 `config/webpack.config.js` 改為 dev 與 prod 都帶（上游只在 development 帶）。代價是同一台機器不能同時裝 dev 與 release 版。

發版步驟、版號規則（`<上游版號>.<fork 修訂>`）與第二台的安裝方式詳見 `docs/distribution.md`。

`src/manifest.json` 雖然是 MV2，但 `config/webpack.config.js` 打包時會把 chromium 分支改寫成 MV3——**Chrome 拿到的是 MV3**。

## Agent skills

### Issue tracker

議題以 markdown 檔案形式存放在本倉庫的 `.scratch/<feature>/` 底下（這個 fork 的 GitHub Issues 已關閉）。詳見 `docs/agents/issue-tracker.md`。

### Triage labels

沿用五個標準 triage 角色，標籤字串與角色名稱相同。詳見 `docs/agents/triage-labels.md`。

### Domain docs

單一 context：根目錄 `CONTEXT.md` + `docs/adr/`。詳見 `docs/agents/domain.md`。
