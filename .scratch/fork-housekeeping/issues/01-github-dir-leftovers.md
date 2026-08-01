# 01 — `.github/` 底下三個已失去對象的檔案

Status: ready-for-agent

## 問題

這個 fork 的 GitHub Issues 已關閉（議題改用本倉庫的 `.scratch/`），以下三個檔案因此沒有作用，其中兩個還會指錯地方：

| 檔案 | 狀況 |
| --- | --- |
| `.github/ISSUE_TEMPLATE/bug_report.md` | Issues 已關閉，模板永遠不會被套用。內文還連向**上游**的 README / README_CN——後者本 fork 已刪除 |
| `.github/workflows/stale.yml` | 自動關閉閒置 issue，沒有對象 |
| `.github/workflows/nodejs.yml` | 上游的 CI。本 fork 沒有用 GitHub Actions，README 也已經不放 CI badge |

`.github/FUNDING.yml` 已於 `4217b28` 一併刪除（與移除捐款段落同源），這裡不再重複。

## 建議

三個都刪。若日後想恢復 CI，`nodejs.yml` 從上游取回即可。

刪除後記得在 `CLAUDE.md` 的分歧清單補上——它們會在從上游 merge 時產生 delete/modify 衝突，解法固定為選擇刪除。

## 為什麼還沒做

發現於 README 繁中化期間（2026-08-02）。當時的範圍決定是「只清與 README 直接同源的殘留」，這三個不同源，所以留到這裡。
