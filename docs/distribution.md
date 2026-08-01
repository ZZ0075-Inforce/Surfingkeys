# 安裝與更新方式

這份文件記錄這個 fork 可以怎麼裝進瀏覽器、怎麼更新。

> **已選定：[選項一 — 載入未封裝](#選項一載入未封裝)**（2026-08-02）
>
> 單機自用，不需要自動更新——更新就是 `git pull` + `npm run build:dev` + 到 `chrome://extensions` 按重新載入。
>
> 另外兩個選項保留在下方當參考。**改用第三個的時機是「開始有第二台機器要同步」**：它省掉私鑰保管、XML 維護、登錄檔操作全部，代價只有第一次的審查等待。

先講一個貫穿全文的限制：**Chrome 在 Windows 與 macOS 封鎖非 Chrome Web Store 來源的 `.crx` 安裝**。把 crx 拖進 `chrome://extensions` 會被直接擋掉。所以「自己 host 一個 crx 讓別人點連結安裝」這件事在 Windows 上是行不通的，繞過的方式只有企業政策。

---

## 選項比較

| | 載入未封裝 | 自架 update_url | CWS Unlisted |
| --- | --- | --- | --- |
| 自動更新 | 無 | 有 | 有 |
| 前置成本 | 無 | 私鑰 + XML + 登錄檔 | US$5 一次性 |
| 每次發版 | rebuild + 按重新載入 | 改版號、打包、傳 Release、改 XML | 上傳 zip |
| 多機同步 | 每台各自 build | 可 | 可 |
| 審查等待 | 無 | 無 | 有 |

單機自用選第一個。兩台以上機器要同步，直接跳到第三個——它省掉私鑰保管、XML 維護、登錄檔操作全部，代價只有第一次的審查等待。第二個的維護成本最高，只在「要自動更新又不想上架」時才划算。

---

## 選項一：載入未封裝

```powershell
npm run build:dev
```

到 `chrome://extensions` 開啟開發人員模式 → 「載入未封裝項目」→ 選 `dist\development\chrome`。

**注意事項**

- 載入的是 `dist\development\chrome`，不是 `src\`。
- **不要用 `npm run build`**——它第一步跑 `npm run clean`（內容是 `rm -rf dist/*`），npm 在 Windows 走 cmd.exe，沒有 `rm`，會直接失敗。用 `build:dev` 或 `build:prod`。
- development 模式下 `config/webpack.config.js:70` 會寫死一個 `manifest.key`，所以 extension ID 是固定的，重新載入不會換。
- 但那個 ID 與 Chrome Web Store 版不同，`chrome.storage` 各自獨立——**設定不會自動帶過去**。裝之前先從商店版的設定頁把設定文字複製出來，裝完貼回去。
- 商店版與這個版本同時啟用會在同一頁掛兩套快捷鍵互相打架，裝好後停用商店版。
- `userScripts` 權限（`webpack.config.js:35`）需要在該擴充的詳細頁打開「允許使用者指令碼」開關，否則相關功能靜默失效。

**更新流程**

```powershell
git pull
npm run build:dev
```

然後到 `chrome://extensions` 按重新載入，**再重新整理網頁**——content script 是頁面載入時注入的，只按擴充的重新載入不夠。

**Firefox 版**

```powershell
$env:browser="firefox"; npm run build:dev
```

---

## 選項二：自架 update_url + 企業政策

GitHub repo 必須是 **public**。Chrome 抓 `updates.xml` 和 `.crx` 時不帶任何認證，private repo 的 raw URL 與 Release asset 都需要授權，Chrome 拿不到。

public repo 只解決「檔案放哪」。安裝動作仍然需要下面的登錄檔政策。

### 一次性設定

**產生簽章金鑰**

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --pack-extension="D:\sideProject\Surfingkeys\dist\production\chrome"
```

第一次不指定 key，Chrome 會在建置目錄旁邊生出 `chrome.crx` 與 `chrome.pem`。

> **這把私鑰決定 extension ID。弄丟就換 ID，所有設定跟著消失。** 改名收到 repo 以外的地方（例如 `D:\keys\surfingkeys.pem`），**絕對不要 commit 進 public repo**。

**算出 extension ID**

```powershell
node -e "const c=require('crypto'),f=require('fs');const k=c.createPublicKey(f.readFileSync('D:/keys/surfingkeys.pem')).export({type:'spki',format:'der'});const h=c.createHash('sha256').update(k).digest('hex').slice(0,32);console.log([...h].map(x=>String.fromCharCode(97+parseInt(x,16))).join(''))"
```

演算法是：公鑰的 DER(SPKI) 取 sha256，前 128 bits 的 hex 逐字元對映 `0→a` … `f→p`。

**在 repo 根目錄放 `updates.xml`**

```xml
<?xml version='1.0' encoding='UTF-8'?>
<gupdate xmlns='http://www.google.com/update2/response' protocol='2.0'>
  <app appid='你的_EXTENSION_ID'>
    <updatecheck
      codebase='https://github.com/ZZ0075-Inforce/Surfingkeys/releases/download/v1.18.0/surfingkeys.crx'
      version='1.18.0' />
  </app>
</gupdate>
```

XML 用 `https://raw.githubusercontent.com/ZZ0075-Inforce/Surfingkeys/master/updates.xml` 存取即可。crx 放 GitHub Releases，比 raw 適合放二進位檔。raw 有幾分鐘的 CDN 快取，改完不會立刻生效。

**寫政策（`HKCU` 不需要系統管理員權限）**

```powershell
$k = "HKCU:\SOFTWARE\Policies\Google\Chrome\ExtensionInstallForcelist"
New-Item -ItemType Directory -Force $k
Set-ItemProperty $k -Name "1" -Value "你的_EXTENSION_ID;https://raw.githubusercontent.com/ZZ0075-Inforce/Surfingkeys/master/updates.xml"
```

重開 Chrome，到 `chrome://policy` 按「重新載入政策」確認有讀到。擴充會自動裝上。

### 每次發版

1. 改 `package.json` 的 `version`——`config/webpack.config.js:13` 是 `manifest.version = package.version`，manifest 版號由這裡決定
2. `npm run build:prod`
3. **刪掉 `dist\production\chrome\sk.zip`**——`webpack.config.js:145` 的 FileManagerPlugin 把打包 zip 丟在建置目錄**裡面**，不刪的話 crx 會把整包 zip 一起裝進去，體積翻倍
4. 帶金鑰打包：
   ```powershell
   & "C:\Program Files\Google\Chrome\Application\chrome.exe" `
     --pack-extension="D:\sideProject\Surfingkeys\dist\production\chrome" `
     --pack-extension-key="D:\keys\surfingkeys.pem"
   ```
5. 建一個新的 GitHub Release，上傳 crx
6. 更新 `updates.xml` 的 `version` 與 `codebase`，push

**版號沒往上跳，Chrome 就不會更新**——這是「怎麼沒更新」最常見的原因。Chrome 約每 5 小時查一次，想立刻驗證就到 `chrome://extensions` 按「更新」。

### 副作用

- 網址列旁會出現「由貴機構管理」，`chrome://management` 會列出這個擴充
- 政策安裝的擴充**無法從 UI 移除**，要刪得刪掉登錄檔那個值
- `installation_mode` 若改用 `ExtensionSettings` 政策，`normal_installed` 允許停用、`force_installed` 連停用都不行

### 選配：把 update_url 寫進 manifest

政策已經提供了 update_url，所以不加也能運作。要加的話在 `config/webpack.config.js` 的 `modifyManifest()` chromium 分支裡補一行：

```js
manifest.update_url = "https://raw.githubusercontent.com/ZZ0075-Inforce/Surfingkeys/master/updates.xml";
```

---

## 選項三：Chrome Web Store 私人發布

一次性 US$5 開發者註冊費。

- **Unlisted**：不出現在搜尋結果，拿到連結的人就能安裝
- **限定群組**：只有指定的 Google 帳號或 Workspace 網域能安裝

自動更新完全走 Chrome 原生機制，不需要私鑰、XML、登錄檔。發版就是上傳 `dist\production\chrome\sk.zip`。

代價是要過審查，而這個擴充需要 `<all_urls>` + `proxy` + `userScripts` + `tabGroups`，審查大概不會快。權限用途要在後台寫清楚。

授權方面沒有問題——上游 [brookhong/Surfingkeys](https://github.com/brookhong/Surfingkeys) 是 MIT，保留授權聲明即可。

### Firefox

Firefox 這條路順很多：AMO 支援 self-distribution，上傳給 Mozilla 簽章但不上架，拿回簽好的 `.xpi` 自己 host，配 `browser_specific_settings.gecko.update_url` 就能自動更新，**免費**。這個 repo 的 firefox build 是 MV2，Firefox 仍完整支援。

---

## 附註：manifest 版本

`src/manifest.json` 寫的是 `manifest_version: 2`，但那只是原始檔。`config/webpack.config.js` 的 `modifyManifest()` 在打包時會針對 chromium 分支改寫成 MV3（`webpack.config.js:30`）——`background.scripts` 轉 `service_worker`、`browser_action` 轉 `action`、補上 `host_permissions` 與 MV3 格式的 `web_accessible_resources`、移除 `content_security_policy`。

**Chrome 拿到的是 MV3，沒有 MV2 停用的問題。** Firefox 與 Safari 分支維持 MV2。
