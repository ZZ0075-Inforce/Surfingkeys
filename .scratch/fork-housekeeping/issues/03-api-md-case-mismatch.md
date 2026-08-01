# 03 — `build:doc` 輸出 `docs/api.md`，但 git 追蹤的是 `docs/API.md`

Status: needs-triage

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
