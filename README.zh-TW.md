<a id="top"></a>

<p align="center">
  <a href="README.md">English</a> · <b>繁體中文</b>
</p>

<p align="center">
  <img src="web/logo.svg" width="112" alt="logo">
</p>

<h1 align="center">脆自動助手</h1>

<p align="center">
  <b>在 Windows 上經營 Threads（脆）的 AI 自動化工具</b><br>
  AI 寫文 · 排程發文 · 關鍵字海巡自動留言 · 多帳號 · 資料全存本機
</p>

<p align="center">
  <a href="CHANGELOG.md"><img alt="version" src="https://img.shields.io/github/v/tag/keezxc1223/threads-auto-helper?style=flat-square&label=version&color=ff7a2f"></a>
  <img alt="platform" src="https://img.shields.io/badge/Windows-10%20%7C%2011-2d3748?style=flat-square">
  <img alt="python" src="https://img.shields.io/badge/Python-3.10%2B-3776ab?style=flat-square">
  <img alt="browser" src="https://img.shields.io/badge/Chrome%20%2F%20Edge-required-4ecdc4?style=flat-square">
  <img alt="ai" src="https://img.shields.io/badge/AI-Claude%20%7C%20ChatGPT-6c8cff?style=flat-square">
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/keezxc1223/threads-auto-helper?style=flat-square"></a>
</p>

<p align="center">
  <a href="#快速開始">快速開始</a> ·
  <a href="#功能">功能</a> ·
  <a href="#頻率限制與帳號安全">帳號安全</a> ·
  <a href="#疑難排解">疑難排解</a> ·
  <a href="#開發者文件">開發者文件</a>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="總覽儀表板">
</p>

> [!WARNING]
> **使用前請注意**：自動化操作可能違反 Threads／Meta 的使用條款，導致觸及降低、功能受限或帳號停權，風險由使用者自行承擔。請先用小號、低頻率測試。完整條款見[免責聲明](#disclaimer免責聲明)。

## 特色

- **AI 自動發文**：設定主題與風格，AI 每天在指定時段內隨機挑時間發 N 篇，可選全自動或審核後才發。
- **手動排程**：自己寫或請 AI 一次產生 1～5 篇讓你挑，可附圖片（最多 10 張）和 1 部影片，立即發、指定時間發，或用「排多天」一次排好往後幾天。
- **關鍵字海巡**：搜尋最新或最相關的貼文，依讚數門檻篩選；AI 先判斷適不適合留言，適合才寫。
- **送出佇列**：每個帳號每小時最多 N 則留言，間隔自動隨機分散，模擬真人節奏。
- **圖片與影片**：自動發文、手動排程、「排多天」、海巡留言都能附圖片和 1 部影片。
- **確認送出**：發文與留言都等 Threads 回覆收下才離開頁面，影片會等上傳與轉檔；失敗會寫明原因。
- **完整紀錄**：發文紀錄附 Threads 貼文連結，留言紀錄可審核、修改、AI 重寫、重試；刪除前都會二次確認。
- **多帳號**：每個帳號一個獨立的 Chrome 設定檔，登入一次就會記住，cookie 互不干擾。
- **四種 AI 來源**：Claude 或 ChatGPT 訂閱登入（不另外計費），或 Claude／OpenAI API Key。
- **防重複**：AI 寫的內容會和近期內容比相似度，太像就重寫；海巡看過的貼文不會再看。
- **控制台介面**：深色儀表板，即時顯示引擎狀態、14 天發文／留言趨勢、處理管線與執行紀錄。
- **AI 用量與額度**：記錄每次 AI 呼叫的 token 用量；Claude／ChatGPT 訂閱可看到 5 小時與每週額度使用率，API Key 可看到速率限制剩餘量。訂閱額度用完時，若另一個訂閱（Claude／ChatGPT）也有登入就自動改用它，重置後換回；沒有可接手的就暫停 AI 寫文與海巡，到重置時間自動繼續。
- **資料全在本機**：帳號、貼文、留言、金鑰都存在 `data/`，不經過任何第三方伺服器（只有 AI 寫文時會把提示詞送到你選的 AI 服務）。

---

## 畫面截圖

| | |
| --- | --- |
| <img src="docs/screenshots/autopost.png" alt="自動發文規則"><br><sub>自動發文規則</sub> | <img src="docs/screenshots/patrol.png" alt="關鍵字海巡任務"><br><sub>關鍵字海巡任務</sub> |
| <img src="docs/screenshots/comments.png" alt="留言紀錄"><br><sub>留言紀錄</sub> | <img src="docs/screenshots/settings.png" alt="設定：AI 來源、模型、用量與額度"><br><sub>設定：AI 來源、模型、用量與額度</sub> |

<sub>截圖中的帳號與內容皆為虛構的示範資料。</sub>

---

## 快速開始

1. 安裝 Google Chrome。Python 3.10 以上沒裝的話，`啟動.bat` 會自動用 winget 安裝 Python 3.13（也可以自己到 [python.org](https://www.python.org/downloads/) 安裝，記得勾選「Add Python to PATH」）。
2. 雙擊 **`啟動.bat`**。第一次會自動安裝套件（約 1～2 分鐘），之後直接開啟桌面視窗。
3. 到「**設定**」選一種 AI 服務，完成登入或填入金鑰，按「測試」確認可用。
4. 到「**帳號**」新增帳號 → 按「開啟瀏覽器登入」→ 在跳出的專屬瀏覽器登入 Threads → 按「檢查登入」。
5. 到「**自動發文**」或「**自動海巡**」建立規則，確認左下角「**排程引擎**」顯示「**運作中**」即可。

每個步驟的細節見[安裝與前置設定](#安裝與前置設定)。

---

## 系統需求

| 項目 | 需求 |
| --- | --- |
| 作業系統 | Windows 10 / 11（主要支援平台） |
| Python | 3.10 以上（開發環境為 3.13） |
| 瀏覽器 | Google Chrome 或 Microsoft Edge（程式會自動尋找） |
| AI 服務 | 四選一，見[AI 服務設定](#2-設定-ai-服務) |
| Threads 介面語言 | **繁體中文**（網頁操作以中文按鈕文字比對，見[開發者文件](#開發者文件)） |

---

## 功能

點擊各項目展開詳細說明。

<details>
<summary><b>總覽</b></summary>

- **目前狀態**：動態雷達顯示正在做什麼（例如「海巡中 · 搜尋「愛情」（關鍵字 1 / 2）· 已寫 1 / 3 則」）、哪個帳號、已進行多久；待命時顯示下一件事與倒數。
- **接下來**：自動發文、排程貼文、海巡、留言佇列各自的下一次預計時間。
- **指標磚**：今日發文、今日留言（附趨勢線與跟昨天比較）、留言佇列、排程中、待審核、失敗；點一下直接跳到對應的紀錄分頁。
- **活動趨勢圖**：每天發文與留言數，可切換 7／14／30 天，滑鼠移上去看當天數字。
- **帳號狀態表**：每個帳號的登入狀態、今日發文與留言、7 天趨勢、佇列、失敗數與最後動作時間。
- **今天每小時**：今天每個小時送出的發文與留言數。
- **海巡任務表**：每個任務 7 天送出數與趨勢、略過率、佇列、待審核與上次執行時間。
- **處理管線**：留言與貼文各狀態（已送出、待送出、待審核、失敗…）的數量比例。
- **AI 用量與額度**：見「設定」說明。
- 新手引導清單：AI 設定、新增帳號、建立規則，全部完成後自動隱藏。
- **執行紀錄**：即時顯示背景工作的每一步與錯誤（保留最近 300 筆）。
- 其他頁面上方也都有指標磚：帳號、自動發文、手動排程、海巡（含 7 天略過率）、發文與留言紀錄；紀錄頁點指標磚就是切換分頁。帳號、海巡任務、自動發文卡片也各自有小圖表與數字。
- 左下角「排程引擎」開關可以隨時暫停或啟動全部自動工作；頂部系統列顯示引擎狀態、AI 來源、已登入帳號數與時間。

</details>

<details>
<summary><b>帳號</b></summary>

- 新增、改名、刪除帳號（刪除前會確認；海巡任務、自動發文規則與未發出的排程會一併刪除，瀏覽器登入資料保留）。
- 「開啟瀏覽器登入」會用該帳號專屬的 Chrome 設定檔（`data/profiles/acc_<id>`）開啟 Threads，登入一次就會記住。
- 「檢查登入」會確認登入狀態，並抓取 `@使用者名稱`（發文紀錄的貼文連結需要它）。

</details>

<details>
<summary><b>自動發文</b></summary>

每個帳號一組規則：

| 設定 | 說明 |
| --- | --- |
| 主題 | 可以填多個，AI 每次挑一個寫 |
| 發到社群／主題 | 選填，一行一個，每篇隨機挑一個，發文時自動在撰寫視窗的「社群或主題」欄位選好；找不到同名時選最接近的建議 |
| 風格 | 內建 10 種範本（老闆親自經營、專業知識分享、幽默吐槽、重點清單…），每種都寫好角度、語氣、寫法與禁忌，點一下帶入後可再修改；也可以按「依主題生成」讓 AI 依你填的主題寫一份專屬的風格，或完全自己寫 |
| 每天篇數 | 超過 5 篇會出現提醒，超過 15 篇會強烈警告 |
| 發文時段 | 開始與結束小時，在時段內隨機挑時間 |
| 篇幅 | 短、中、長 |
| 發文方式 | **自動發出**，或**審核後才發**（放到「發文紀錄 → 待審核」） |
| 固定附圖／影片 | 選填，圖片最多 5 張、影片 1 部，每篇都會附上 |

</details>

<details>
<summary><b>手動排程</b></summary>

- 左邊撰寫，字數上限 500（符合 Threads 限制），即時顯示字數。
- 「**AI 幫我寫**」：輸入主題、風格（可點 10 種內建範本帶入再修改）、篇數（1～5）、篇幅，挑一篇帶入。
- **發到社群／主題**：選填，一行一個，加入排程時隨機挑一個（貼文上會顯示，可再編輯），會記住上次填的清單。
- 附件：圖片最多 10 張，影片 1 部（mp4 / mov / webm）。
- 發文時間：立即，或指定日期時間。
- 「**排多天**」：選開始日期、連續幾天（最多 30 天）與每天的發文時間，會列出每個時段，逐篇輸入內容與附件（時間可個別修改），也能填主題讓 AI 填滿空白時段，最後一次加入排程。時間到時電腦與程式要開著。
- 右邊列出待審核、排程中、已發佈、失敗的貼文，可立即發、編輯、刪除。

</details>

<details>
<summary><b>發文紀錄</b></summary>

集中顯示自動發文與手動排程的所有貼文，預設開在「已發佈」。

- **分頁**：已發佈、排程中、待審核、失敗，各自顯示數量。
- **來源篩選**：全部、AI 自動發文、手動排程。
- **貼文連結**：發佈成功後，程式會到該帳號的個人檔案頁，用內文比對找到剛發的貼文並存下網址。點「在 Threads 查看」直接開啟。
- **補上連結**：較早發的、沒有連結的貼文，可以在「已發佈」按「補上連結」批次補齊。
- **刪除確認**：刪除前會顯示貼文開頭讓你確認。已發佈的貼文只會刪除本機紀錄，**不會**刪除 Threads 上的貼文。

> 連結比對以內文開頭約 20 個字為準。已刪除或太舊捲不到的貼文會找不到；開頭完全相同的多篇貼文可能會對錯。

</details>

<details>
<summary><b>自動海巡</b></summary>

每個任務包含：

| 設定 | 說明 |
| --- | --- |
| 關鍵字 | 可多個，依序搜尋 |
| 搜尋排序 | 「最近」或「最相關」 |
| 留言策略 | AI 寫留言時的語氣與立場；內建 10 種範本（真誠參與討論、專業建議、同理共鳴、延伸提問…），每種都寫好角度、語氣、寫法與禁忌，點一下帶入後可再修改；也可以按「依關鍵字生成」讓 AI 依關鍵字寫一份專屬策略；任務卡片上的策略預設收合 |
| 留言篇幅 | **短**（1 句、20 字內）、**中**（1～2 句、40 字內）、**長**（2～4 句、60～120 字，會分享經驗或看法）、**依貼文內容**（AI 看貼文決定長短，提問、求推薦會回長一點）、**隨機**（每則從短中長隨機挑） |
| 固定結尾 | 選填。每則留言最後另起一行補上這段話（例如「想了解更多可以看我的置頂文」），AI 寫的內容不會重複它 |
| AI 判斷 | 啟用（預設）：AI 先判斷這篇適不適合留言；不啟用：每篇都留言，策略裡的跳過規則不算數 |
| 最低讚數 | 低於門檻的貼文略過 |
| 執行間隔 | 幾分鐘跑一次 |
| 每次最多 | 每次執行最多留幾則 |
| 留言方式 | **自動送出**，或**審核後才送出**（放到「留言紀錄 → 待審核」） |
| 附圖／影片 | 選填，圖片最多 5 張、影片 1 部，會改用完整回覆視窗附上 |

AI 會先判斷作者與貼文用途、對照留言策略，不適合（違反策略，或符合「設定 → 海巡 AI 預設跳過條件」）就標為「略過」，並在留言紀錄記下略過原因；預設跳過條件（不相關、店家宣傳、敏感話題）可以在設定頁查看與修改；覺得略過太多可以把任務的「AI 判斷」改成不啟用，每篇都留言。修改策略後，佇列裡還沒送出的留言會在送出前重新判斷（人工改過或核准過的不動）。任務卡片上可以「立即執行」、編輯或刪除（刪除前會確認，已產生的留言紀錄會保留）。

想先試留言策略好不好用，按任務卡片或編輯視窗的「**測試留言**」：會照正式海巡的方式搜尋貼文、讓 AI 判斷並寫留言，列出每篇會留什麼、略過哪些與判斷理由，**但不會送出**，也不進佇列、不標記看過。策略可以在測試視窗直接改了再測（會用到 AI 額度）。

</details>

<details>
<summary><b>留言紀錄</b></summary>

預設開在「已送出」。

| 分頁 | 可以做的事 |
| --- | --- |
| 待審核 | 修改、AI 重寫、拒絕、核准，或「全部核准」 |
| 待送出 | 顯示下一則預計送出時間；送出前可修改、AI 重寫、取消 |
| 已送出 | 查看留言內容、原貼文與送出時間 |
| 失敗 | 查看錯誤原因，修改後重試 |
| 略過／取消 | 每筆會顯示略過原因；AI 判斷不適合的可以選「還是要留言」，沒有原因的舊紀錄可以按「查看原因」重新判斷；取消的可以恢復送出 |

</details>

<details>
<summary><b>設定</b></summary>

設定頁先列出分類按鈕（AI 寫手、AI 用量、帳號定位、執行與頻率、海巡跳過條件），點進去只顯示該分類，上方分頁可直接切換。

- **AI 服務與模型**：四種來源切換，模型清單自動偵測。
- **AI 用量與額度**：今日／本月呼叫次數與 token，以及最近 14 天每日用量。額度依來源而定：

  | 來源 | 顯示的額度 |
  |---|---|
  | Claude 訂閱登入 | 5 小時、每週額度使用率與重置時間，另附本月等值 API 費用（僅供參考，訂閱不另計費） |
  | ChatGPT 訂閱登入 | 透過 Codex CLI 即時查詢 5 小時、每週使用率與重置時間，另附依 API 牌價估算的本月等值費用（僅供參考，訂閱不另計費） |
  | Claude／OpenAI API Key | 每分鐘速率限制剩餘量；帳戶儲值餘額官方沒有開放金鑰查詢，請到官方後台查看 |

- **每小時留言上限**：每個帳號分開計算，預設 6 則。
- **品牌定位**：帳號的定位、語氣與禁忌，AI 寫文與留言都會參考。
- **海巡 AI 預設跳過條件**：一行一條，所有海巡任務共用；留言策略沒另外規定時才套用，可按「還原預設」。

</details>

---

## 安裝與前置設定

### 1. 安裝與啟動

**一鍵啟動（建議）**：雙擊 `啟動.bat`。沒有 Python 會先自動安裝；啟動器會檢查套件，缺了才安裝，然後用 `pythonw` 在背景執行。黑色視窗會等到桌面視窗開好才自動關閉；主程式啟動失敗時會停住並顯示錯誤內容，方便截圖回報。

**手動啟動**：

```bash
pip install -r requirements.txt
python main.py
```

程式會在 `127.0.0.1` 上挑一個空的連接埠啟動，並用 pywebview 開啟桌面視窗；pywebview 開不起來時會改用預設瀏覽器。

### 2. 設定 AI 服務

| 選項 | 計費方式 | 需要 |
| --- | --- | --- |
| **Claude 訂閱登入**（預設） | 用 Claude Pro 或 Max 訂閱額度，不另外計費 | Claude 訂閱；[Claude Code](https://claude.com/claude-code) CLI 會自動幫你安裝 |
| **ChatGPT 訂閱登入** | 用 ChatGPT Plus 或 Pro 訂閱額度，不另外計費 | ChatGPT 訂閱；Codex CLI（缺 Node.js 也會一併安裝）會自動幫你安裝 |
| **Claude API Key** | 依用量計費 | [Anthropic API 金鑰](https://console.anthropic.com/) |
| **OpenAI API Key** | 依用量計費 | [OpenAI API 金鑰](https://platform.openai.com/) |

- **訂閱登入**：在設定頁按「登入 Claude」或「登入 ChatGPT」，會開一個視窗並開啟官方登入網頁，用 Google 或 Email 登入都可以（ChatGPT 請選「Sign in with ChatGPT」）。還沒安裝 CLI 時按鈕會變成「安裝並登入」，先自動安裝再接著登入：Claude Code 用官方 `install.ps1`（不需要 Node.js），Codex 用 npm 安裝，沒有 Node.js 會先用 winget 裝好 Node.js LTS。
- **API Key**：貼上金鑰後按「測試」。金鑰只存在本機的 `data/threads.db`。
- AI 回覆格式不對時會自動重試。

### 3. 登入 Threads 帳號

1. 「帳號」→「新增帳號」，取一個好認的名字。
2. 按「**開啟瀏覽器登入**」，會開一個該帳號專屬的 Chrome 視窗。
3. 在**那個視窗**裡登入 Threads（可以用 Instagram 帳號）。
4. 回到助手按「**檢查登入**」，顯示「已登入 @使用者名稱」就完成了。

> [!NOTE]
> 每個帳號的登入狀態都存在自己的瀏覽器設定檔，跟你平常用的 Chrome 完全分開。之後就算關掉瀏覽器，下次也不用再登入。

### 4. 建立自動規則並啟動

- 想定期發文 →「自動發文」
- 想自動找貼文留言 →「自動海巡」
- 第一次建議選「**審核後才發**／**審核後才送出**」，確認 AI 寫的內容符合預期後再改成全自動。

---

## 頻率限制與帳號安全

Threads 會偵測機器人行為。程式內建以下保護：

| 項目 | 建議值 | 超過時 |
| --- | --- | --- |
| 每天發文 | ≤ 5 篇 | 超過 15 篇會出現強烈警告 |
| 每小時留言 | ≤ 6 則 | 超過 15 則會出現強烈警告 |

- **隨機化**：發文時間在時段內隨機挑；留言間隔約為 `60 ÷ 每小時上限` 分鐘，再加上隨機變動。
- **模擬真人**：用真實滑鼠事件點擊、逐字輸入，送出前有「閱讀」停頓。
- **執行模式**：預設「依序」，所有帳號排隊輪流做，同一時間只操作一個瀏覽器，最穩定。到「設定 → 執行與頻率」可改成「多帳號同時」，並自訂最多同時操作幾個帳號；速度較快，但同一台電腦同時操作多個帳號較容易被判定為同一人。不論哪種模式，同一個帳號一次都只做一件事。
- **模擬人打字**：「設定 → 執行與頻率」的開關，預設開啟。開著時發文和留言會幾個字幾個字輸入、隨機停頓；關掉就整段直接貼上，速度快很多。切換後馬上生效。
- **建議**：新帳號先用低頻率跑幾天；內容盡量多元，避免同樣的留言反覆出現。

---

## 疑難排解

| 症狀 | 可能原因與解法 |
| --- | --- |
| 雙擊 `啟動.bat` 一閃就關 | v1.14.2 起沒裝 Python 會自動安裝。舊版請手動安裝 Python 並勾選「Add Python to PATH」；也確認是否已先把壓縮檔解壓縮 |
| 黑色視窗顯示「主程式意外結束」 | 把畫面上的錯誤截圖回報；完整內容在 `data/app.log` |
| 「找不到 Chrome 或 Edge」 | 安裝 Google Chrome |
| 帳號一直顯示未登入 | 要在「開啟瀏覽器登入」跳出的**那個視窗**登入，不是平常的 Chrome；登入後再按「檢查登入」 |
| 「找不到『新串文』按鈕」 | 頁面還沒載入完，或 Threads 改版。查看 `data/app.log`，並確認 `app/threads_bot.py` 的選擇器 |
| 「Threads 拒絕發佈」「發佈失敗」「附件上傳失敗」 | 帳號可能被限制，或網路中斷。先到該帳號的瀏覽器確認有沒有發出，再決定要不要重送 |
| 「沒有在時間內完成發佈」「沒有在時間內處理完」 | 網路慢或影片太大，到該帳號的瀏覽器確認是否已發出，避免重複發 |
| 「附加的影片檔案不見了」 | `data/uploads/` 裡的影片被刪除或移走，重新選擇影片 |
| 「送出後視窗沒有關閉」 | 網路慢或附件太大，到該帳號的瀏覽器確認是否已發出 |
| 「影片沒有加進撰寫視窗」 | Threads 不接受這部影片（太長、比例太極端或格式不支援），換一部或轉成 mp4 再試 |
| 發文成功但沒有連結 | 到「發文紀錄 → 已發佈」按「補上連結」；提示抓不到使用者名稱時，先到「帳號」按「檢查登入」 |
| AI 測試失敗 | 訂閱登入：確認 CLI 已安裝並登入；API：確認金鑰正確且有額度 |
| 紀錄出現「額度已用完，預計幾點恢復」 | 訂閱的 5 小時或每週額度用完了。不用處理，AI 寫文與海巡會暫停到重置時間自動繼續，排好的貼文與留言照常送出 |
| 用量卡片沒有顯示額度 | 先呼叫一次 AI（按「測試 AI」）。ChatGPT 訂閱請確認已登入、Codex CLI 是最新版 |
| 留言一直「失敗」 | 貼文可能已刪除或限制回覆，或帳號被限制。先降低每小時上限、暫停一段時間 |
| AI 一直判斷「不適合留言」 | 關鍵字太廣或風格描述太嚴格。調整關鍵字或留言風格 |
| 視窗沒出現 | 查看 `data/app.log`；也可以用 `python main.py` 在主控台執行看錯誤訊息 |

回報問題時請附上錯誤畫面與 `data/app.log` 的相關段落（**不要**附上 `data/` 裡的其他檔案）。

---

## 資料與隱私

| 位置 | 內容 | 注意 |
| --- | --- | --- |
| `data/threads.db` | 帳號、貼文、留言、規則、AI 用量、設定（**含 API 金鑰**） | 不要分享 |
| `data/profiles/` | 各帳號瀏覽器設定檔（**含 Threads 登入 cookie**） | 外流等於帳號外洩 |
| `data/uploads/` | 上傳的圖片與影片 | 無 |
| `data/app.log` | 執行記錄 | 回報問題時可附上相關段落 |

- `data/` 已列在 `.gitignore`，**絕對不要上傳到 GitHub 或分享給別人**。
- **搬到新電腦**：把整個資料夾（含 `data/`）複製過去即可。
- **重設**：關掉程式後刪除 `data/`，所有帳號都要重新登入。

---

## 開發者文件

<details>
<summary>展開開發者文件（架構、運作流程、資料庫、API、專案結構）</summary>

### 架構

```
┌──────────────────┐   HTTP (127.0.0.1)   ┌──────────────────┐   SQLite   ┌────────────┐
│ 原生 JS 單頁介面  │ ───────────────────► │ FastAPI          │ ─────────► │ threads.db │
│ pywebview 視窗   │ ◄─────────────────── │ app/server.py    │ ◄───────── │            │
└──────────────────┘                      └──────────────────┘            └─────▲──────┘
                                                                                │
                                          ┌──────────────────┐                  │
                                          │ 背景排程執行緒    │ ─────────────────┘
                                          │ app/worker.py    │
                                          └───┬──────────┬───┘
                                  AI 寫文／留言 │          │ 瀏覽器操作
                                       ┌──────▼───┐ ┌────▼────────────┐  CDP (WebSocket)  ┌───────────────────┐
                                       │ app/ai.py│ │ threads_bot.py  │ ────────────────► │ Chrome            │
                                       └──────────┘ │ cdp.py          │                   │ 每帳號獨立設定檔   │
                                                    └─────────────────┘                   └───────────────────┘
```

### 技術組成

| 層 | 技術 | 用途 |
| --- | --- | --- |
| 介面 | 原生 HTML / CSS / JS | 單頁介面，無框架、無建置步驟；圖示、圖表、儀表全為 inline SVG |
| 桌面外殼 | [pywebview](https://pywebview.flowrl.com/) | 桌面視窗，失敗時改用瀏覽器 |
| 後端 | Python + [FastAPI](https://fastapi.tiangolo.com/) + [uvicorn](https://www.uvicorn.org/) | REST API 與靜態檔 |
| 資料庫 | SQLite | 每次呼叫開新連線，寫入加鎖，避免跨執行緒問題 |
| 瀏覽器 | Chrome DevTools Protocol + [websocket-client](https://github.com/websocket-client/websocket-client) | 不用 Selenium / Playwright，直接以 `--remote-debugging-port` 操作 |
| AI | [anthropic](https://github.com/anthropics/anthropic-sdk-python)、[openai](https://github.com/openai/openai-python)、Claude Code CLI、Codex CLI | 寫文、寫留言、判斷適不適合留言 |

### 核心模組（`app/`）

| 模組 | 職責 |
| --- | --- |
| `db.py` | SQLite 結構、啟動時自動升級欄位、設定存取、記錄 |
| `server.py` | 所有 REST API 與靜態檔服務 |
| `worker.py` | 背景排程：自動發文、到點發文、海巡、留言佇列 |
| `patrol_test.py` | 海巡測試：搜尋並試寫留言，只回傳結果、不送出 |
| `threads_bot.py` | Threads 網頁操作：登入檢查、搜尋、發文、回覆、附件上傳與送出確認、個人頁比對貼文網址 |
| `cdp.py` | 尋找與啟動 Chrome、DevTools Protocol 封裝（導覽、執行 JS、滑鼠鍵盤事件、上傳檔案） |
| `ai.py` | 四種 AI 來源整合、提示詞、模型清單偵測、相似度檢查、用量與額度記錄 |

### 背景排程流程（`worker.py`）

預設（依序）由一條常駐執行緒依序處理所有帳號，一次只操作一個瀏覽器；改成「多帳號同時」時，每個帳號一條執行緒各自跑下面的流程，同時開工的帳號數不超過設定的上限（`max_parallel`）。同一帳號的瀏覽器操作另有鎖，排程與網頁上的手動操作不會撞在一起。

1. **自動發文規則**：到了 `next_at` 就請 AI 寫一篇，排進 `posts`（審核模式設為 `pending`），再隨機挑下一次時間。
2. **到點貼文**：發出 `scheduled_at` 已到的貼文 → 到個人頁比對內文 → 記下 `url`。
3. **海巡任務**：到了間隔時間 → 搜尋關鍵字 → 略過 `seen` 裡的貼文 → AI 判斷並寫留言 → 排進 `comments`。
4. **留言佇列**：依每帳號每小時上限，送出 `approved` 的留言。

程式中斷時卡在 `sending` 的項目，下次啟動會自動恢復成待發狀態。

### AI 用量記錄（`ai.py`）

| 來源 | 取得方式 |
| --- | --- |
| Claude Code CLI | `claude -p --output-format stream-json --verbose`：`result` 事件有 token 與 `total_cost_usd`，`rate_limit_event` 有 `five_hour`／`seven_day` 使用率 |
| Codex CLI | `codex exec --json`：`turn.completed` 事件有 token；等值費用依 API 牌價估算；額度用 `codex app-server` 的 `account/rateLimits/read` 即時查詢（快取 60 秒），查不到才讀 `~/.codex/sessions` 裡未過期的 `rate_limits` |
| Claude API | `with_raw_response`：`usage` 與 `anthropic-ratelimit-*` 標頭 |
| OpenAI API | `with_raw_response`：`usage` 與 `x-ratelimit-*` 標頭 |

每次呼叫寫入 `ai_usage` 資料表；最新的額度快照存在 `settings` 的 `ai_limits_<來源>`。

### Threads DOM 對照（`threads_bot.py`）

選擇器於 2026-11-27 實地確認，記錄在 `threads_bot.py` 檔頭。**Threads 改版時主要調整這個檔案。**

| 操作 | 選擇器 |
| --- | --- |
| 貼文容器 | `div[data-pressable-container="true"]`，內含 `a[href="/@user/post/<code>"]` 與 `<time datetime>` |
| 搜尋排序 | `a[aria-label="最近"]` / `a[aria-label="最相關"]` |
| 發文 | 「新串文」或「有什麼新鮮事？」按鈕（必須真實滑鼠點擊）→ `div[role="dialog"]` 內的 contenteditable 與「發佈」按鈕 |
| 回覆框 | `[contenteditable][role="textbox"]`，`aria-placeholder` 以「回覆」開頭 |
| 回覆送出 | 同區塊內 svg `<title>` 為「回覆」的按鈕 |
| 附圖／影片回覆 | `[aria-label="展開撰寫工具"]` 開完整視窗 |
| 確認送出 | 監看 `/rupload_igvideo/`、`/rupload_igphoto/` 與 `/api/v1/media/configure_text_*` 請求（202 為轉檔中，網站會自己重試） |

### 資料庫結構（`data/threads.db`）

| 資料表 | 用途 | 重要欄位 |
| --- | --- | --- |
| `accounts` | 帳號 | `name`、`username`、`logged_in`、`checked_at` |
| `posts` | 貼文 | `text`、`images`、`scheduled_at`、`status`（`pending` / `scheduled` / `sending` / `sent` / `failed`）、`source`（`manual` / `auto`）、`tag`、`posted_at`、`url` |
| `autopost` | 自動發文規則（每帳號一筆） | `topics`、`tags`、`persona`、`per_day`、`start_hour`、`end_hour`、`length`、`review`、`next_at` |
| `tasks` | 海巡任務 | `keywords`、`recent`、`length`（`短` / `中` / `長` / `依內容` / `隨機`）、`mode`（`auto` / `review`）、`interval_min`、`max_per_run`、`min_likes`、`last_run` |
| `comments` | 留言 | `post_url`、`author`、`post_text`、`draft`、`status`（`pending` / `approved` / `sending` / `sent` / `failed` / `skipped` / `rejected`）、`sent_at` |
| `seen` | 海巡看過的貼文 | `(account_id, post_url)` |
| `ai_usage` | 每次 AI 呼叫一筆 | `ts`、`provider`、`model`、`input_tokens`、`output_tokens`、`cost_usd`、`ok` |
| `logs` | 執行紀錄 | `ts`、`level`、`msg` |
| `settings` | 鍵值設定 | AI 來源、金鑰、模型、每小時上限、品牌定位、額度快照 |

欄位升級寫在 `db.init()`：用 `PRAGMA table_info` 檢查，缺了才 `ALTER TABLE`。新增欄位請照同樣模式。

### API 一覽

伺服器只監聽 `127.0.0.1`。

| 方法 | 路徑 | 說明 |
| --- | --- | --- |
| GET | `/api/state` | 總覽統計與執行狀態 |
| GET | `/api/stats?days=` | 總覽圖表用：每日發文／留言數與各狀態合計 |
| POST | `/api/worker/toggle` | 啟動或暫停背景排程 |
| GET / POST | `/api/accounts` | 列出或新增帳號 |
| PUT / DELETE | `/api/accounts/{id}` | 修改或刪除帳號 |
| POST | `/api/accounts/{id}/open` · `/close` · `/check` | 開或關瀏覽器、檢查登入 |
| GET / POST | `/api/posts` | 列出或新增貼文 |
| PUT / DELETE | `/api/posts/{id}` | 編輯或刪除貼文 |
| POST | `/api/posts/{id}/now` | 立即發出（或重試、核准） |
| POST | `/api/posts/find_urls` | 替沒有連結的已發佈貼文補上網址 |
| POST | `/api/upload` · GET `/api/file` | 上傳附件（`?name=檔名`，檔案放在請求本文，`Content-Type: application/octet-stream`）或讀取附件 |
| POST | `/api/ai/posts` | AI 產生貼文 |
| POST | `/api/schedule/plan` | 產生排程時間 |
| GET / PUT | `/api/autopost` · `/api/autopost/{account_id}` | 自動發文規則 |
| GET / POST | `/api/tasks` | 列出或新增海巡任務 |
| PUT / DELETE | `/api/tasks/{id}` | 修改或刪除海巡任務 |
| POST | `/api/tasks/{id}/run` | 立即執行海巡 |
| GET / POST | `/api/patrol/test` · `/api/patrol/test/stop` | 海巡測試的進度與結果、開始、停止（不送出留言） |
| GET | `/api/comments?status=` | 依狀態列出留言 |
| PUT | `/api/comments/{id}` | 修改留言 |
| POST | `/api/comments/{id}/retry` · `/cancel` · `/redraft` | 核准或重試、取消、AI 重寫 |
| POST | `/api/comments/approve_all` | 全部核准 |
| GET / PUT | `/api/settings` | 設定 |
| GET | `/api/ai/status` | CLI 安裝與登入狀態 |
| GET | `/api/ai/usage?days=` | 目前 AI 來源的用量與額度 |
| POST | `/api/ai/login` · `/models` · `/test` | AI 登入、模型清單、測試 |
| GET | `/api/logs?after=` | 增量讀取執行紀錄 |

### 開發注意事項

- 改 `web/` 只要重新整理視窗；改 `app/` 要重開程式。
- 前端每隔幾秒自動重畫列表；使用者正在輸入或開著對話框時會跳過，避免打斷。
- 所有瀏覽器操作集中在 `threads_bot.py`，按鈕文字比對以**繁體中文**介面為準。
- 刪除類操作一律走 `confirmDelete()` 二次確認，不使用瀏覽器原生 `confirm()`。

### 專案結構

```
Threads自動助手/
├── 啟動.bat              # 雙擊啟動
├── launcher.py           # 檢查並安裝套件，以無主控台模式啟動 main.py
├── main.py               # 進入點：初始化 DB、啟動 worker 與 API、開視窗
├── requirements.txt
├── app/
│   ├── db.py             # SQLite 結構、自動升級、設定、記錄
│   ├── server.py         # FastAPI REST API
│   ├── worker.py         # 背景排程
│   ├── threads_bot.py    # Threads 網頁操作
│   ├── cdp.py            # Chrome DevTools Protocol 封裝
│   └── ai.py             # AI 整合與用量記錄
├── web/
│   ├── index.html
│   ├── app.js            # 單頁介面（網址路由，例如 #comments）
│   ├── app.css
│   └── logo.svg          # 程式 LOGO 與分頁圖示
├── docs/screenshots/     # README 截圖（示範資料）
└── data/                 # 執行時產生，不納入版控
    ├── threads.db
    ├── app.log
    ├── profiles/         # 各帳號瀏覽器設定檔
    └── uploads/          # 上傳的附件
```

</details>

---

## 版本

目前版本寫在 `app/__init__.py`，介面左上角與總覽頁都會顯示。各版本的變更見 [CHANGELOG.md](CHANGELOG.md)。

---

## License

本專案採用 **MIT License** 授權釋出，詳見 [LICENSE](LICENSE)。

允許自由使用、修改、再散佈與商業利用，惟須保留原始著作權與授權聲明。

---

## Disclaimer（免責聲明）

### 1. 平台條款與帳號風險

本工具透過瀏覽器自動化操作 Threads 網頁。自動發文、自動留言等行為可能違反 Threads／Meta 的服務條款或社群守則，導致貼文觸及降低、功能限制、帳號暫停或永久停權。**開發者對因使用本工具造成的任何帳號損失或衍生糾紛，概不負責。**

### 2. AI 產生內容

貼文與留言由第三方 AI 服務產生，可能出現事實錯誤、不當用語或與原貼文脈絡不符的內容。建議使用「審核後才發／才送出」模式，**使用者須對以自己帳號發出的所有內容負完全責任。**

### 3. 禁止用途

請勿將本工具用於垃圾訊息、騷擾、詐騙、散布不實資訊、冒充他人、操縱輿論或任何違法行為。

### 4. 資料安全

本工具將登入 cookie 與 API 金鑰以明文存在本機 `data/` 資料夾。使用者應自行保護電腦與該資料夾的安全；因電腦遭入侵、資料夾外流所造成的損失，由使用者自行承擔。

### 5. 使用者責任

使用者應自行遵守所在地之法律法規，包括但不限於《個人資料保護法》《著作權法》《公平交易法》。任何因濫用、誤用或違法使用本工具所引發之法律糾紛、民事賠償或刑事責任，均由使用者個人承擔。

---

**使用本軟體，即視為您已完整閱讀並同意上述全部免責條款。**

<p align="right"><a href="#top">回到頂端</a></p>
