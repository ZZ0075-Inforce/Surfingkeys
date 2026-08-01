# ADR-0002：設定頁直接改寫 HTML，不接 l10n 機制

- 狀態：已接受
- 日期：2026-08-02

## 背景

專案已經有一套 l10n 機制：`src/content_scripts/common/utils.js` 的 `initL10n()` 讀 `src/pages/l10n.json`，以英文原字串為 key 查表。但它只有三個呼叫點：

- `ui/frontend.js` — usage popover 的按鍵說明
- `ui/frontend.js` — rich hints 的即時提示
- `content_scripts/options.js` — 設定頁「按鍵對應」區塊的**說明欄**

`README.md` 對 `settings.language` 的描述也直說了，它是 "the language of **the usage popover**"。

設定頁本身不在涵蓋範圍內：`src/pages/options.html` 有約 25 條硬編碼英文，`options.js` 另有 7 處（其中 2 條 proxy 說明、1 條重設警告、2 個 banner 訊息）。要把設定頁繁中化，必須在兩種做法之間選一個。

## 決定

**直接把 `options.html` 與 `options.js` 裡的英文字串改寫成繁中**，不為設定頁引入任何 l10n 機制。

同時把 `<html lang="en">` 改為 `zh-TW`、`<title>` 改為「Surfingkeys 設定」。

## 考慮過的替代方案

**接一套 `data-l10n` 掃描機制**：在 HTML 元素上標註 `data-l10n` 屬性，於 `options.js` 初始化時掃描並用 `initL10n` 替換，字串全部收進 `l10n.json`。

這個方案的好處是英文原文留在 HTML 當 key、語言可切換、字串集中管理。放棄的原因：

1. 它要動 `options.js` 的初始化流程——那才是真正的核心邏輯，分歧面比改 HTML **更大**而非更小
2. 設定頁有三條字串混著行內標籤（`<kbd>`、`<a>`、巢狀 `<p>` 與 `<b>`），其中 `localPathHelp` 一條就含兩個連結、一個 `<b>` 和一個巢狀 `<p>`。要用屬性標註處理得重構 DOM 結構
3. 這個 fork 只有一個使用者，而且永遠只要繁中。「可切換語言」是不會被用到的能力

## 後果

- `options.html` 與 `options.js` **永久與上游分歧**。上游改動這兩個檔案時會衝突，但衝突面侷限在這兩檔，解法就是把新增的句子翻一翻
- 設定頁不再受 `settings.language` 影響，永遠是繁中；`l10n.json` 管的三個介面仍然受它影響。兩套機制觸發條件不同，但因為使用者的 `navigator.language` 就是 `zh-TW`，實際觀感一致
- **直接改寫 HTML 會打破 JS 對顯示文字的比對**。實作時就踩到一次：`options.js` 原本以 `if (this.innerText === "Reset")` 判斷重設按鈕的兩段式確認，`<h3>` 改成「重設設定」後該比較永遠為 false，按下重設會跳過警告直接清空設定。已改用 `dataset.confirming` 旗標，行為與上游相同但不再依賴文字比對。

  同一類問題在新分頁又出現一次，而且更隱蔽：`start.js` 原本用 `document.querySelector('#show-full-list-of-surfingkeys>a')`，那個 id 是 `marked` 從標題文字 `## [Show full list of Surfingkeys](#)` **自動 slugify 產生的**。標題翻成中文後 `marked` 產生的是 `id="顯示完整快速鍵列表"`，選擇器會回傳 `null` 並拋 TypeError。已改成用 `a[href="#full-list"]` 選取——href 不受文字影響。

  **日後改任何介面文案前，必須先確認 JS 沒有依賴那段文字**：直接比對（`innerText === "..."`）、或間接依賴（由文字產生的 DOM id、class、slug）都算。
