# 04 — `npm test` 的 7 個失敗（上游／環境既有）

Status: needs-triage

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
