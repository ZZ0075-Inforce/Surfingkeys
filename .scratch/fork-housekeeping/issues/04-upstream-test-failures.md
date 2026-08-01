# 04 — `npm test` 的上游既有失敗（7 個已修 6 個，剩 1 個不處理）

Status: wontfix

## 現況

`npm test` 目前 **127 通過、7 失敗、1 todo**。7 個失敗分佈在三組：

| 測試 | 數量 | 錯誤 |
| --- | --- | --- |
| `tests/background/start.test.js` | 2 | `ReferenceError: TextEncoder is not defined` |
| `tests/content_scripts/common/normal.test.js` | 4 | `TypeError: chrome.runtime.getURL is not a function` |
| `tests/content_scripts/markdown.test.js` | 1 | `Cannot read properties of null (reading 'shadowRoot')` |

## 這些不是本 fork 造成的

已驗證：三組失敗碰到的原始碼（`src/content_scripts/common/insert.js`、`src/background/llm.js`、`src/content_scripts/markdown.js`）**這個分支從未修改過**。

```powershell
git diff master..HEAD --name-only    # 三個檔案都不在清單裡
```

成因看起來都是環境層面的：

- **TextEncoder**：`aws4fetch`（`src/background/llm.js` 的相依）需要它，jsdom 沒有提供而 Node 有。多半只要在 `config/jest/afterEnv.js` 補一個 polyfill
- **chrome.runtime.getURL**：測試的 chrome mock 不完整，`insert.js:177` 呼叫到它
- **shadowRoot**：讀取到 null 的元素，可能與 jsdom 版本行為有關

## 為什麼標成 needs-triage

`CLAUDE.md` 的方針是「上游的一般功能開發、bug 修復不是這裡的重點；除非跟繁中化或精簡有關，否則不主動接」。這三組都不相關，所以先不接。

但有一個反面理由值得考慮：`npm test` 只要是紅的，就沒辦法當成「改壞了沒有」的守門員——例如 `tests/docs/settings-doc.test.js` 失敗時會混在既有的紅字裡。目前的替代做法是看數字有沒有變差（記在 `CLAUDE.md` 的常用指令一節）。

三個裡面 TextEncoder 那個看起來最便宜，可以先單獨處理。

## 背景

`npm test` 原本**完全跑不起來**——`@babel/runtime` 未宣告，jest 在 globalSetup 就掛掉；修好後 Windows 又卡在 `spawn('npm')` 找不到 `npm.cmd`。兩個都已於 `2047136` 修掉，這 7 個失敗是修好之後才第一次看得到的。

順帶更正一個舊推測：`tests/nvim` 四組**全部通過**，它們用 mock transport，不需要真的 neovim。

## Comments

**2026-08-02** — 7 個裡修好 6 個，剩 1 個標為 wontfix。現況：**133 通過、1 失敗、1 todo**。

### 已修（都是環境層面，成因明確）

**`TextEncoder is not defined`（2 個）** —— jsdom 沒有提供 `TextEncoder`／`TextDecoder`，但 `aws4fetch`（`src/background/llm.js` 的相依）在載入時就要用。瀏覽器本身有，所以在 `config/jest/afterEnv.js` 補上 Node `util` 的實作即可。

**`chrome.runtime.getURL is not a function`（4 個）** —— `normal.test.js` 的 mock 只給了 `chrome.extension.getURL`（MV2 舊 API），但 `insert.js:177` 呼叫的是 `chrome.runtime.getURL`。同一個倉庫裡能通過的 `frontend.test.js` mock 的正是後者，所以這單純是 mock 沒跟著 API 搬家。補上 `runtime.getURL` 即可。

### 未修：`markdown.test.js` 的 `follow links generated from markdown`

按 `f` 之後 `div.surfingkeys_hints_host` 沒有被建立，`querySelector` 回傳 null。

**已排除的可能**：

- 不是本 fork 造成的——把 `src/content_scripts/common/default.js` 換回 master 版（`50c88ea`）重跑，一樣失敗
- 不是時序問題——在 dispatch 之後補 `await new Promise(r => setTimeout(r, 0))` 無效
- 不是對應遺失——`normal.mappings.find('f')` 存在，annotation 正確
- 不是頁面沒 render——`document.querySelectorAll('a').length` 是 2

**目前最可疑的地方**：測試 mock 的矩形自相矛盾——

```js
{ width: 100, height: 10, top: 100 * i, left: 0, bottom: 0, right: 0 }
```

`bottom` 與 `right` 都寫死 0，與 `top`／`width`／`height` 對不起來。`utils.js` 的 `filterOverlapElements` 會走 `isElementDrawn(e, be)`，若它（或後續的視窗範圍判斷）用到 `bottom`／`right`，這個矩形會被當成畫面外而濾掉，於是沒有元素可產生提示標籤、宿主也就不會建立。要往下追的話從 `src/content_scripts/common/utils.js:579` 的 `filterOverlapElements` 與 `isElementDrawn` 開始。

**為什麼不修**：到這裡已經不是環境設定問題，而是要實際除錯 hints 的元素過濾邏輯。`CLAUDE.md` 的方針是「上游的一般功能開發、bug 修復不是這裡的重點」——前面 6 個修掉是因為它們擋住了「`npm test` 能不能當守門員」這件事，成本也只有各兩行；這一個不是。

**這個標記可以隨時翻案**。上面的排除清單就是重新開工時的起點，不用從零查起。
