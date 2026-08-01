# 01 — `l10n.json` 的 253 條 zh-TW 譯文尚未逐條驗收

Status: ready-for-human

## 現況

`src/pages/l10n.json` 的 `zh-TW` 區塊有 253 條，於 `7444f8e` 加入，**尚未經使用者逐條過目**。使用者已連續延後三次（每次都選擇「先往下做」）。

介面本身實測通過——`?` 說明 popover、設定頁、熱鍵停用都正常，所以這不是功能問題，是譯文觀感問題。

## 最容易後悔的幾個決定

這幾條是當初在「Vim 術語優先」的風格下自行拍板的，值得優先看：

- **`Yank` 保留原文**（例如「Yank 元素的文字」）——中英夾雜感最重的一個。當時給的選項是「拉取（或保留 yank）」，選了保留。理由記在 `CONTEXT.md`：刻意與 `copy`（複製）區分，維持 Vim 詞彙的對應
- **`Proxy` 保留原文**——理由是設定頁下拉選單的值就是 `PROXY` / `SOCKS5` / `HTTPS` / `SOCKS4`，譯成「代理伺服器」會與選項值脫節
- **`Omnibar` 保留原文**——Surfingkeys 自創詞，且設定名稱（`omnibarPosition`、`omnibarMaxResults`）都是這個字
- `分頁`（tab，出現 40 次）、`捲動`（scroll）、`提示標籤`（hints）

## 改譯法時務必同步的地方

1. **`CONTEXT.md`** —— 那是這個專案的 ubiquitous language，改了譯法卻沒改它，下一個 agent 會照舊表翻
2. **`README.md` 的 settings 說明** —— 59 條說明用的是同一套術語（`rich hints`、`輸入框`、`頁框`、`佈景主題`…）
3. 上述兩者都改完後，重跑譯文檢查腳本

## 驗證工具

兩支都存在 `.scratch/l10n-zh-tw-review/tools/`，可直接從倉庫根目錄執行：

```powershell
node .scratch/l10n-zh-tw-review/tools/validate-l10n.js
node .scratch/l10n-zh-tw-review/tools/check-md.js README.md CONTEXT.md CLAUDE.md
```

- **`validate-l10n.js`** —— 檢查 `l10n.json` 的 zh-TW：對 zh-CN 的覆蓋率、18 個 feature group 標題、`{0}` 佔位符保留、簡體字掃描、漏翻、以及 `CONTEXT.md` 的 `_避免_` 用詞
- **`check-md.js`** —— 同一份簡體字清單套用在 markdown 文件上，外加禁用詞檢查

**簡體字清單踩過一次坑**：第一版誤把繁簡通用字（目、前、入、行、面、剪、出、示、窗、搜、果）當成簡體字，產生 130 個假警報。兩支腳本都有 `[0] 清單自我檢查` 這一關擋住這類錯誤，**不要拆掉**。

`check-md.js` 也踩過一次假警報：它原本會把 `_避免_：` 那些**本來就該列出禁用詞**的行判成違規。現在會跳過那些行，並對 `CONTEXT.md` 略過禁用詞檢查（術語表就是定義它們的地方）。`ALLOW` 清單裡的兩條例外同理。

修完之後它抓到兩個真實錯誤：commit 訊息與 ADR 裡的 `简中版`（簡體字），以及 `單詞`（`CONTEXT.md` 明文禁用，word 應為「單字」）。

## 為什麼是 ready-for-human

譯文觀感沒有客觀標準，需要使用者自己看過。agent 能做的是把可疑的挑出來問，不是替他決定。
