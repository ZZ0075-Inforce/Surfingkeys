# 02 — 沒有 upstream remote，「從上游 merge」目前做不到

Status: ready-for-agent

## 問題

```
$ git remote -v
origin  https://github.com/ZZ0075-Inforce/Surfingkeys.git (fetch)
origin  https://github.com/ZZ0075-Inforce/Surfingkeys.git (push)
```

只有 `origin`，指向 fork 本身。

`CLAUDE.md` 有一整節「與上游的關係」在講從上游 merge 時哪些檔案衝突是預期的、哪些代表改動溢出了——但實際上**現在沒辦法 merge**，因為根本抓不到上游。

## 建議

```powershell
git remote add upstream https://github.com/brookhong/Surfingkeys.git
git fetch upstream
```

加完之後在 `CLAUDE.md` 的「與上游的關係」開頭補一句 remote 名稱，讓後續的 agent 知道要 fetch 哪個。

## 注意

`git fetch upstream` 之後不要急著 merge。先確認分歧清單是最新的——目前清單裡有 15 個檔案，其中 `README.md` 與上游幾乎沒有共同內容，`README_CN.md` 已刪除會產生 delete/modify 衝突。

## 為什麼還沒做

發現於 README 繁中化期間（2026-08-02）查 `git remote` 時。與當時的工作範圍無關，所以沒有順手加——加 remote 會改變 fetch 行為，值得單獨做並確認。
