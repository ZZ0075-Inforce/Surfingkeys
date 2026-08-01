# 03 — `build:doc` 輸出 `docs/api.md`，但 git 追蹤的是 `docs/API.md`

Status: resolved

## 問題

`package.json` 的 `build:doc` 腳本結尾是 `-o docs/api.md`（小寫），但 git 追蹤的檔案是 `docs/API.md`（大寫）：

```
$ git ls-files docs/
docs/API.md
...
```

Windows 與 macOS 的檔案系統預設不分大小寫，所以在這兩個平台上輸出會直接覆蓋 `API.md`，看起來一切正常。**在 Linux 上會產生第二個檔案**，`docs/api.md` 與 `docs/API.md` 並存且內容可能不同步。

這是上游的缺陷，不是本 fork 造成的。

## 為什麼標成 needs-triage 而不是直接修

修法有兩種，選哪個取決於還沒問過的事：

1. 改 `build:doc` 輸出成 `docs/API.md`——最小改動，但如果上游哪天改成小寫就會再衝突
2. 把追蹤的檔案改名為 `docs/api.md`——要同步改 `README.md` 裡的連結（目前指向 `docs/API.md`）

只在 Windows 上開發的話這個問題永遠不會浮現，也可以合理地選擇不處理。

## 為什麼還沒做

發現於 README 繁中化期間（2026-08-02）盤點 `docs/` 時。屬於上游 bug，依 `CLAUDE.md` 的方針不主動接。

## Comments

**2026-08-02** — 採第一個修法：`package.json` 的 `build:doc` 輸出路徑改為 `docs/API.md`，對齊 git 追蹤的檔名。

選它而不是把追蹤檔改名的理由：改一個字元，而且 `README.md` 的連結本來就指向 `docs/API.md`，不必連帶修改。

**副作用**：跑了一次 `npm run build:doc` 驗證，發現倉庫裡那份 `API.md` 是舊版 `documentation` 套件產生的——重新產生後有 308 行差異。已確認**41 個 API 完全相同，只是排列順序不同**，沒有任何遺失。一併提交，否則往後每次跑 `build:doc` 都會留下一份 308 行的髒 diff。
