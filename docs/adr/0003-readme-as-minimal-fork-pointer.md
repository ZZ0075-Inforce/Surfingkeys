# ADR-0003：README 縮為極簡的 fork 指標，刪除簡中版

- 狀態：已接受
- 日期：2026-08-02

## 背景

上游有兩份 README：`README.md`（英文，704 行）與 `README_CN.md`（簡體中文，約 660 行）。繁中化的最後一塊就是它們。

開工前的調查推翻了幾個原本的假設：

**一、兩份 README 早已分歧，不是 1:1 翻譯。** `README.md` 有跨瀏覽器相容性表格、`API Documentation`、`Other`；`README_CN.md` 有 `编译` 而前者沒有，開頭敘述還停在「0.9.15 開始支援火狐」的舊文。近三年 `README.md` 改了 28 次、`README_CN.md` 只有 20 次，且最後更新停在 2025-10-08，比英文版落後五個多月——**上游自己已經半放棄簡中版**。

**二、README 與介面字串幾乎不重疊。** `l10n.json` 的 253 條 `zh-TW` 字串，只有 11 條（4.3%）在 `README.md` 裡出現過，而且多是 `Omnibar`、`Proxy`、`Help` 這種單字。原本擔心的「同一批按鍵說明要翻兩次」並不存在——README 是散文與程式碼範例，`l10n.json` 是 mapkey 的短說明。

**三、功能說明在產品內已經是繁中的。** 按 `?` 的說明 popover 與新分頁的快速上手清單都已繁中化。README 再扛一份 39KB 的使用手冊，等於同一份內容維護兩處。

**四、只有一塊內容是 README 獨有的。** `settings` 屬性清單。那些預設值散落在 `src/content_scripts/common/runtime.js` 與 `src/background/start.js`，`docs/API.md` 由 documentation.js 從 JSDoc 產生、只涵蓋 `mapkey` 這類函式，**不含 settings**。刪掉這張表，這 59 個設定就只剩原始碼可查。

**五、那張表已經漂移了。** 逐條對照原始碼後找到 5 處錯誤（`richHintsForKeystroke` 寫 500 實為 1000、`omnibarSuggestion` 寫 false 實為 true、三個正規表示式與實作不符），另有 6 個設定從未被記載（含 `lurkingPattern`——`CONTEXT.md` 有「潛伏模式」這個術語，但那個模式怎麼啟用從來沒寫）。

## 決定

1. **只留一份 `README.md`，內容為繁中**，刪除 `README_CN.md`
2. README 的讀者是**自己與 AI agent**，不是對外的繁中使用者
3. **不重複上游的功能說明**——連回上游 README，並指向已繁中化的 `?` 說明 popover
4. **不重複倉庫內既有文件**——安裝、建置、術語、決策背景都只放一句話結論加指向 `docs/distribution.md`、`CLAUDE.md`、`CONTEXT.md`、`docs/adr/` 的指標
5. **保留並修正 `settings` 屬性清單**：以原始碼為準改掉 5 處漂移、補上 6 條遺漏，共 59 條
6. 保留 fork 出處聲明、Credits 與 License；**移除捐款段落**與 `.github/FUNDING.yml`
7. 新增 `tests/docs/settings-doc.test.js`，在 `npm test` 時比對表格與原始碼

成品 148 行。

## 理由

- **AI agent 讀 repo 的慣例入口就是 `README.md`。** 讓它維持上游原文會主動誤導——說明著已經移除的百度別名、指向已經刪掉的捐款區塊。這比沒有 README 更糟
- **重複的文件必然漂移，而且是靜默地漂移。** `README_CN.md` 落後上游五個月、settings 表格錯了 5 條，都不是有人決定不維護，是沒人發現。與其立志維護一份 39KB 的鏡像，不如只留唯一來源的那一塊並用測試釘住
- **寫錯的參考比沒有參考更糟。** 這是保留 settings 清單卻要求它以原始碼為準的理由，也是為它寫測試的理由
- 刪除 `README_CN.md` 的 merge 成本低——上游本來就少動它，而且衝突解法固定（一律選擇刪除）
- MIT 的義務由 `LICENSE` 檔案本身滿足，README 怎麼寫不影響合法性。保留出處與 Credits 是禮貌與實用（agent 才知道去哪找上游），捐款導流則不屬於 attribution，且與已經移除的設定頁捐款區塊保持一致

## 後果

- `README.md` 與上游幾乎沒有共同內容，日後 merge 直接取本地版；`README_CN.md` 會產生 delete/modify 衝突，一律選擇刪除。兩者都已記入 `CLAUDE.md` 的分歧清單
- 想查上游功能說明時多一跳。可接受——`?` popover 才是日常查按鍵的地方，README 從來不是
- `settings` 表格仍是手工鏡像。測試只比對**預設值**，說明文字漂移抓不到。上游新增設定時測試會報「原始碼有、README 沒有」
- 本 ADR 不涵蓋 `l10n.json` 的 253 條——那是 [ADR-0001](./0001-zh-tw-strings-rewritten-not-converted.md)，且尚未經逐條驗收
