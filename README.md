# Surfingkeys（繁體中文化 fork）

[brookhong/Surfingkeys](https://github.com/brookhong/Surfingkeys) 的 fork。上游是提供 Vim 風格鍵盤操作的 Chrome / Firefox 擴充套件，這個 fork 把介面改成繁體中文（台灣用語），並移除自己用不到的功能。

**這是自用的 fork，不對外散布。** 上游的一般功能開發與 bug 修復不在這裡處理。

## 與上游的差異

- **繁體中文化**——介面字串（`l10n.json` 的 `zh-TW` 區塊，253 條）、設定頁、新分頁、工具列 popup
- **精簡**——移除百度搜尋別名、捐款區塊、指向上游的問題回報入口
- **建置修復**——上游 gitignore 了 `package-lock.json` 造成的相依漂移，共三處

逐檔案的分歧清單與原因見 [CLAUDE.md](./CLAUDE.md)。譯法的取捨見 [CONTEXT.md](./CONTEXT.md) 與 [docs/adr/](./docs/adr/)。

## 安裝

目前用「載入未封裝」：

```powershell
npm install
npm run build:dev
```

然後在 `chrome://extensions` 開啟開發人員模式 → 「載入未封裝項目」→ 選 `dist\development\chrome`。

更新：`git pull` → `npm run build:dev` → 按重新載入 → **再重新整理網頁**（content script 是頁面載入時注入的）。

這條路是刻意選的——單機自用不需要自動更新。另外兩條（自架 `update_url`、Chrome Web Store 私人發布）見 [docs/distribution.md](./docs/distribution.md)。

## 建置

```powershell
npm run build:dev     # 開發版打包到 dist/development/<browser>/
npm run build:prod    # 正式版打包到 dist/production/<browser>/
npm run build:doc     # 從 JSDoc 產生 API 文件
npm test              # jest
```

`npm run build` 在 Windows 會失敗——第一步的 `npm run clean` 用 `rm -rf`，npm 走 cmd.exe 沒有這個指令。用 `build:dev` / `build:prod`。

其他建置陷阱見 [CLAUDE.md](./CLAUDE.md)。

## 功能說明

**這份 README 不重複上游的功能說明。**

- 按 `?` 叫出說明 popover——是查按鍵最快的地方。繁中化範圍：`l10n` 表涵蓋說明 popover、設定頁、工具列 popup、新分頁；執行期提示訊息（banner、hints 標籤等）與 manifest 快捷鍵說明屬上游核心檔，維持英文
- 新分頁有繁中的快速上手清單
- 完整的功能敘述見[上游 README](https://github.com/brookhong/Surfingkeys/blob/master/README.md)（英文）
- 自訂設定的 API（`mapkey`、`map`、`unmap`…）見 [docs/API.md](./docs/API.md)

只有下面這份 `settings` 屬性清單是產品內查不到、上游文件也已經漂移的，所以留在這裡。

## settings 屬性

寫在設定頁（`;e` 或 `chrome://extensions` → 選項）的 JavaScript 裡，例如：

```javascript
settings.scrollStepSize = 120;
settings.omnibarPosition = "bottom";
```

以下 59 條**全部對照原始碼核對過**（`src/content_scripts/common/runtime.js` 與 `src/background/start.js`）。`tests/docs/settings-doc.test.js` 會在 `npm test` 時比對這張表與原始碼的預設值，不符即失敗。

| key | 預設值 | 說明 |
|:---|:---|:---|
| settings.showModeStatus | false | 是否一律在狀態列顯示模式狀態。 |
| settings.showProxyInStatusBar | false | 是否在狀態列顯示 Proxy 資訊。 |
| settings.richHintsForKeystroke | 1000 | 按鍵後顯示 rich hints 的延遲（毫秒），設 0 停用。 |
| settings.useLocalMarkdownAPI | true | 是否用內建的 [marked](https://github.com/chjj/marked) 解析 Markdown；否則改用 GitHub 的 Markdown API。 |
| settings.focusOnSaved | true | 離開 vim editor 後是否把焦點移回輸入框。 |
| settings.omnibarMaxResults | 10 | Omnibar 每頁列出幾筆結果。 |
| settings.omnibarHistoryCacheSize | 100 | 從瀏覽記錄抓取的項目上限。 |
| settings.omnibarPosition | "middle" | Omnibar 的位置。可為 "middle"、"bottom"。 |
| settings.omnibarSuggestion | true | 是否顯示建議網址。 |
| settings.omnibarSuggestionTimeout | 200 | 查詢建議網址前的等待時間（毫秒）。可避免不必要的 HTTP 請求與觸發 API 流量限制。 |
| settings.focusFirstCandidate | false | Omnibar 是否自動聚焦第一個候選項。 |
| settings.tabsThreshold | 100 | 開啟的分頁超過這個數量時，改用 Omnibar 選分頁。 |
| settings.verticalTabs | true | 分頁選擇器是否垂直排列。 |
| settings.clickableSelector | "" | 額外的 CSS 選擇器，讓提示標籤模式也挑得到這些元素，例如 `*.jfk-button, *.goog-flat-menu-button`。 |
| settings.clickablePat | `/(https?:\/\/\|thunder:\/\/\|magnet:)\S+/ig` | 從純文字中辨識可點擊連結的正規表示式，辨識到的可用 `O` 開啟。 |
| settings.editableSelector | `div.CodeMirror-scroll,div.ace_content` | 額外視為可編輯元素的 CSS 選擇器。 |
| settings.smoothScroll | true | 按 `j` / `k` / `e` / `d` 捲動頁面或元素時是否使用平滑捲動。 |
| settings.modeAfterYank | "" | 在視覺模式 yank 文字後退回哪個模式。可為 ""、"Caret"、"Normal"，預設 "" 表示不動作。 |
| settings.scrollStepSize | 70 | 按一次 `j` / `k` 的捲動步進量。 |
| settings.scrollFriction | 0 | 首次捲動後、進入連續捲動前要克服的阻尼。數值越大首步之後越明顯頓一下，但第一步會更精準。 |
| settings.scrollFallback | false | 聚焦的元素在該方向捲不動時，是否退回捲整份文件。 |
| settings.nextLinkRegex | `/(\b(next)\b)\|下页\|下一页\|后页\|下頁\|下一頁\|後頁\|>>\|»/i` | 比對「下一頁」連結的正規表示式。上游的預設值刻意同時涵蓋簡繁兩種寫法。 |
| settings.prevLinkRegex | `/(\b(prev\|previous)\b)\|上页\|上一页\|前页\|上頁\|上一頁\|前頁\|<<\|«/i` | 比對「上一頁」連結的正規表示式。 |
| settings.hintAlign | "center" | 提示標籤相對目標元素的對齊方式。可為 "left"、"center"、"right"。 |
| settings.hintExplicit | false | 只剩一個提示標籤可選時，是否仍等待明確按鍵才動作。 |
| settings.hintShiftNonActive | false | 按住 Shift 選提示標籤所開的新分頁，是否成為作用中分頁。 |
| settings.defaultSearchEngine | "g" | Omnibar 使用的預設搜尋引擎。 |
| settings.blocklistPattern | undefined | 比對要**完全停用** Surfingkeys 的網站的正規表示式。與 `lurkingPattern` 的待命不同。 |
| settings.focusAfterClosed | "right" | 關閉目前分頁後改聚焦哪一個分頁。可為 "left"、"right"、"last"。 |
| settings.repeatThreshold | 9 | 可重複執行的動作次數上限。 |
| settings.tabsMRUOrder | true | Omnibar 是否依最近使用順序列出已開啟的分頁。 |
| settings.historyMUOrder | true | Omnibar 是否依使用頻率順序列出瀏覽記錄。 |
| settings.newTabPosition | 'default' | 新分頁開在哪個位置。可為 "left"、"right"、"first"、"last"、"default"。 |
| settings.interceptedErrors | [] | 指定 Surfingkeys 要為哪些錯誤顯示錯誤頁面，好讓你在那些頁面上也能用 Surfingkeys。`["*"]` 涵蓋所有錯誤，`["net::ERR_NAME_NOT_RESOLVED"]` 只涵蓋該項。完整錯誤清單見 [net_error_list.h](https://github.com/adobe/chromium/blob/master/net/base/net_error_list.h)。 |
| settings.enableEmojiInsertion | false | 是否在插入模式啟用 emoji 補完。 |
| settings.startToShowEmoji | 2 | 冒號後要輸入幾個字元才顯示 emoji 建議。 |
| settings.language | undefined | 說明 popover 的語言。目前有 `zh-TW`、`zh-CN`、`ru-RU`、`ko-Kr`，字串表在 [l10n.json](./src/pages/l10n.json)。留空則依 `navigator.language` 判斷——**精確比對**，`zh-TW` 不會退回 `zh-CN`。 |
| settings.stealFocusOnLoad | true | 頁面載入後是否阻止輸入框自動取得焦點。預設開啟，讓你載入完就能直接用 Surfingkeys，否則得先按 `Esc` 離開輸入框。 |
| settings.enableAutoFocus | true | 滑鼠點擊元件後是否允許自動聚焦。與 `stealFocusOnLoad` 不同，後者只管頁面載入當下。舉例：頁面上有個隱藏的輸入框，使用者點了別的連結後它才顯示——不希望它一顯示就被聚焦的話設為 false。 |
| settings.theme | undefined | 以 CSS 改寫 Surfingkeys UI 元件外觀的佈景主題。 |
| settings.caseSensitive | false | 頁面內尋找與 Omnibar 是否區分大小寫。 |
| settings.smartCase | true | 搜尋字串含大寫字母時，是否自動改為區分大小寫。 |
| settings.cursorAtEndOfInput | true | 進入輸入框時是否把游標放到結尾；false 則放回上次離開時的位置。 |
| settings.digitForRepeat | true | 數字鍵是否保留給重複次數；設 false 可把數字鍵拿來做對應。 |
| settings.editableBodyCare | true | 輸入模式會在可編輯元素取得焦點時自動啟用。但若某個視窗／頁框的 `document.body` 整個可編輯（例如 docs.google.com），輸入模式就會一直開著，等於 Normal 模式的按鍵全部失效。設為 true 可避免這種情況下自動進入輸入模式。 |
| settings.ignoredFrameHosts | `["https://tpc.googlesyndication.com"]` | 用 `w` 在頁框之間循環時要略過的來源，例如廣告用的頁框。 |
| settings.aceKeybindings | "vim" | ACE 編輯器的按鍵配置，設 "emacs" 改用 Emacs 配置。 |
| settings.caretViewport | null | 以 `[top, left, bottom, right]` 限制按 `v` 進入視覺模式時產生提示標籤的範圍。例如 `[window.innerHeight / 2 - 10, 0, window.innerHeight / 2 + 10, window.innerWidth]` 只為畫面垂直中央的文字產生提示標籤。 |
| settings.mouseSelectToQuery | [] | 啟用「滑鼠選取即查詢」的網站清單。 |
| settings.autoSpeakOnInlineQuery | false | 行內查詢時是否自動用 TTS 朗讀查詢字串。 |
| settings.showTabIndices | false | 是否在分頁標題顯示分頁編號。 |
| settings.tabIndicesSeparator | "\|" | 分頁編號與原標題之間的分隔字元。 |
| settings.disabledOnActiveElementPattern | undefined | 當作用中元素符合此 pattern 時自動停用 Surfingkeys，作用中元素改變後再恢復。典型用途是讓你能在大型下拉選單裡打字定位選項，例如 `settings.disabledOnActiveElementPattern = "ul.select-dropdown-options";`。 |
| settings.lurkingPattern | undefined | 比對要進入**潛伏模式**的網站的正規表示式。潛伏模式下 Surfingkeys 待命但不主動作用，與 `blocklistPattern` 的完全停用不同。 |
| settings.smartPageBoundary | false | 捲到頁面最頂或最底時是否發出邊界事件，供提示標籤等功能反應。 |
| settings.textAnchorPat | `/(^[\n\r\s]*\S{3,}\|\b\S{4,})/g` | `yv` / `ymv` / `cq` 產生提示標籤時，用來從頁面抽出文字片段的正規表示式。 |
| settings.useNeovim | false | vim editor 是否改用透過 native messaging 連上的 neovim，而非內建的 JS 實作。 |
| settings.defaultLLMProvider | "ollama" | LLM 對話預設使用的 LLM 供應商。 |
| settings.defaultVoice | "Daniel" | TTS 朗讀使用的語音名稱。 |

### settings.theme 範例

把狀態列字型調大：

```javascript
settings.theme = `
    #sk_status, #sk_find {
        font-size: 20pt;
    }
`;
```

### 不在這張表裡的設定

上表是**能寫在設定頁 JS 裡**的設定。另有一類只存在 `chrome.storage`、**寫在設定頁沒有用**——它們得靠快捷鍵或設定頁的 UI 元件來改。

原因在 `src/background/start.js:1352`：設定頁的 JS 是以 `scope: "snippets"` 送到 background 的，而那裡只會採納 background `conf` 物件已有的鍵，其餘**靜默丟棄**。

目前唯一會讓人踩到的是 **PDF 檢視器**：

| 做什麼 | 怎麼做 |
| --- | --- |
| 關掉 Surfingkeys 的 PDF 檢視器，改用 Chrome 原生的 | 開一份 PDF，按 `;s` |
| 再開回來 | 在原生檢視器的 PDF 上按 `;s` |

`;s` 會依你當下在哪決定方向，並把結果存起來套用到之後所有 PDF。**不要寫 `settings.noPdfViewer = 1`**，那樣沒有作用。

其餘同類的（`blocklist`、`marks`、`sessions`、瀏覽記錄、Proxy 設定）都是內部狀態或由 popup／設定頁的 UI 管理，不需要手動設。

## Credits

上游作者 [brookhong](https://github.com/brookhong)，以及打包進產物的第三方套件：

* [ACE editor](https://github.com/ajaxorg/ace)——vim editor
* [marked](https://github.com/chjj/marked)——Markdown 解析
* [pdf.js](https://github.com/mozilla/pdf.js)——PDF 檢視器
* [vimium](https://github.com/philc/vimium)、[cVim](https://github.com/1995eaton/chromium-vim)——這個擴充套件出現之前的日子

## License

MIT License，Copyright (c) 2015 brookhong。見 [LICENSE](./LICENSE)。
