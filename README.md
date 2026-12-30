# X 專家文章整理

這是一個純靜態網站，用來整理 X（Twitter）股票專家發布的文章與貼文，並標示每篇偏向**偏多**、**偏空**，或**中性／未表態**，供閱讀台股資訊時對照。

**不構成投資建議。**

## 目前狀態

**專家篩選名單已交付，共 13 個帳號。已查證文章已收錄，共 956 篇。**

- `data/experts.json` 只包含交付名單中的 13 位專家。每位專家有 `grade`（`A` 或 `B`）與 `gradeNote`。
- `data/posts.json` 收錄 956 篇已查證文章與貼文。
- 時間範圍：2026-12-14 至 2026-12-28（台北時間）。
- 立場分布：偏多 57 篇、偏空 24 篇、中性／未表態 875 篇。
- 每則 `stanceBasis.quote` 都保留原文短引。非中文短引另存 `quoteZh` 繁體中文翻譯；原文已是中文者標示 `quoteZhStatus: alreadyChinese`，不另作翻譯。網站若遇到 `alreadyChinese`，只顯示原文短引，不重複列出翻譯列。
- 不要自行改寫摘要、引述、立場或標的，也不要新增附件以外的文章。
- 不要加入名單以外的帳號。
- 不要把原文全文或全文翻譯寫進本儲存庫。

本儲存庫目前為**私人**。公開與否尚未決定。請勿把儲存庫改成公開，也請勿啟用會讓內容公開的 GitHub Pages 發布。

## 網站頁面

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 整理一覽。頁首上方先列出川普 Truth Social 的市場相關貼文（最新 5 則），再提供專家文章篩選。可用「隱藏川普文章」收合該區塊，選擇會留在瀏覽器中。可依專家、等級、日期、立場、相關標的與關鍵字組合篩選。同一公司若收錄代號不同，會合併成同一個標的選項。卡片會顯示專家等級、原文短引；非中文短引另顯示中文翻譯。 |
| `trump.html` | 川普 Truth Social 已收錄的市場相關貼文。可依立場、類型、日期與關鍵字篩選，並顯示目前結果的立場則數。 |
| `experts.html` | 依專家瀏覽。列出已交付的專家、A／B 等級、分級說明與帳號連結。 |
| `post.html?id=貼文ID` | 單篇整理，含專家等級、立場判斷依據的原文短引與中文翻譯。長文的 `id` 是網址，連結會先做網址編碼。 |
| `404.html` | 找不到頁面時的說明。 |

本機預覽：

```bash
python3 -m http.server 8000
```

然後開啟 `http://127.0.0.1:8000/`。請用本機伺服器開啟，不要直接用 `file://`，否則瀏覽器無法讀取 JSON。

## 資料檔

之後新增文章時，只改資料檔即可。

### `data/experts.json`

專家名單。目前只收錄交付名單中的帳號。每一筆至少包含：

| 欄位 | 說明 |
| --- | --- |
| `name` | 顯示名稱，取自交付名單。 |
| `handle` | X 帳號，不含 `@`。 |
| `profileUrl` | X 帳號連結。 |
| `longformUrl` | 交付名單中的長文連結。若名單沒有提供網址，省略此欄。 |
| `longformNote` | 交付名單中的長文註記，例如「未找到定期長文」或「長文歸屬無法確認」。 |
| `grade` | 專家等級。`A` 表示身分經第三方查證；`B` 表示匿名或本人自述，列為觀察。 |
| `gradeNote` | 該專家的分級說明，使用繁體中文。 |

不要加入名單以外的帳號。

### `data/posts.json`

收錄的文章與貼文。目前共 956 篇。每一筆至少包含下列欄位：

| 欄位 | 說明 |
| --- | --- |
| `id` | 原文識別碼。X 貼文使用貼文 ID；長文使用原文網址。方便去重。 |
| `expertName` | 專家名稱。 |
| `xHandle` | X 帳號，不含 `@`。 |
| `publishedAt` | 發布時間。使用台北時間 ISO 8601，並標示 `+08:00`，例如 `2026-12-28T09:30:00+08:00`。 |
| `timeNote` | 選填。若原文沒有可靠時刻，以這段說明為準，避免把 `00:00` 讀成實際發布時刻。 |
| `sourceUrl` | 原文連結。 |
| `summary` | 重點摘要。只整理實際讀到的內容。 |
| `tickers` | 涉及的公司或台股標的，可多個。每筆含 `code`（代號）與 `name`（名稱）。沒有明確標的時用 `[]`。 |
| `stance` | 立場。使用 `bullish`（偏多）、`bearish`（偏空）或 `neutral`（中性／未表態）。 |
| `stanceBasis` | 判斷立場的依據。包含 `quote`（引用原文關鍵句）與 `sourceUrl`（該句來源連結）。另含 `quoteZhStatus`：`translated`（已附 `quoteZh` 繁體中文翻譯）、`alreadyChinese`（原文已是中文，不另譯）或 `unavailable`（無法忠實翻譯）。只翻譯既有短引，不收錄原文全文。 |
| `publicOnly` | 可能是布林值 `true`，也可能是字串「公開可見內容」。字串會原樣顯示。 |
| `paywallNote` | 選填。付費牆說明。有此欄時，單篇頁會顯示原文說明。 |
| `sourceType` | 來源類型，例如「X 貼文」或「長文平台」。 |
| `collectedAt` | 收錄時間。同樣使用台北時間 ISO 8601，並標示 `+08:00`。 |

立場標示：

- `bullish`：偏多
- `bearish`：偏空
- `neutral`：中性／未表態。原文沒有明確方向，或無法判斷時使用。

### `data/trump-posts.json`

Donald Trump（`@realDonaldTrump`）在 Truth Social、且與市場相關的已查證公開貼文。收錄範圍包括戰爭與地緣政治、貿易與關稅、聯準會與利率、經濟與產業、稱讚或批評特定公司，以及虛擬貨幣；與市場無關的貼文不收錄。與專家文章分開存放，不要寫進 `data/posts.json`。目前共 17 則，全部 `marketRelated` 為 true，時間範圍 2026-12-22 至 2026-12-29（台北時間），依發布時間由新到舊排列。

每一筆至少包含：`id`、`author`、`handle`、`platform`、`publishedAt`（台北時間 `+08:00`）、`sourceUrl`、`kind`（`original`／`quote`／`retruth`）、`marketRelated`、`summary`、`tickers`、`stance`、`stanceBasis`、`stanceReason`、`publicOnly`、`collectedAt`。若摘要或短引來自第三方封存的圖片說明或影片逐字稿，會另有 `note`。首頁顯示最新 5 則；完整列表見 `trump.html`。只整理公開內容的摘要與短引，不要加入原文全文或全文翻譯。

## 如何新增一篇，並避免重複收錄

1. 只收錄 `data/experts.json` 名單內的專家。
2. 打開 `data/posts.json`。
3. 先檢查是否已收錄同一篇：
   - 以原文識別碼（`id`）判斷；或
   - 以原文連結（`sourceUrl`）判斷。
4. 若 `id` 或 `sourceUrl` 已存在，不要再新增一筆。若內容有更新，只修改既有那一筆。
5. 若尚未收錄，在陣列末端新增一筆，欄位依上表填寫。只寫入已查證內容，不要自行推測摘要、引述或立場。
6. 時間一律寫成台北時間，並加上 `+08:00`。若原文只有日期、沒有時刻，加上 `timeNote` 說明，不要讓讀者以為是 `00:00` 發布。
7. 立場必須能回到原文關鍵句；把該句放進 `stanceBasis.quote`，並附上該句來源連結。若短引不是中文，補上 `quoteZh` 繁體中文翻譯，並將 `quoteZhStatus` 設為 `translated`；若原文已是中文，只標 `alreadyChinese`。不要加入原文全文或全文翻譯。
8. 若只能看到付費牆外的公開部分，將 `publicOnly` 設為 `true`，並用 `paywallNote` 說明；摘要也不要補寫未公開內容。公開貼文可用字串「公開可見內容」。
9. 存檔後重新整理網站，用專家、日期、立場與標的篩選確認該篇出現，且沒有重複卡片。

可用下面指令快速檢查是否有重複的 `id` 或 `sourceUrl`：

```bash
python3 - <<'PY'
import json
from collections import Counter
posts = json.load(open("data/posts.json", encoding="utf-8"))
ids = Counter(p.get("id") for p in posts)
urls = Counter(p.get("sourceUrl") for p in posts)
dup_ids = [k for k, v in ids.items() if k and v > 1]
dup_urls = [k for k, v in urls.items() if k and v > 1]
print("篇數:", len(posts))
print("重複 id:", dup_ids or "無")
print("重複 sourceUrl:", dup_urls or "無")
PY
```

## GitHub Pages 與公開範圍

儲存庫內已放入 `.github/workflows/pages.yml`，作為之後若決定發布時可用的 GitHub Actions 部署設定。

請注意：

- GitHub Pages 網站會公開在網際網路上，**即使來源儲存庫仍是私人**。
- 若帳號方案不支援以私人儲存庫作為 Pages 來源，就無法在維持私人的前提下使用 GitHub Pages。
- 只有 GitHub Enterprise Cloud 的存取控制，才能把 Pages 網站限制給授權使用者。
- 因此目前**沒有啟用** GitHub Pages，工作流程也**不會**在推送時自動部署。
- 在公開與否決定前，請勿手動執行該工作流程，也請勿到 Settings → Pages 開啟發布。

若之後確定要公開網站，再由儲存庫擁有者決定是否啟用 Pages，並視需要把工作流程改為在 `main` 更新時部署。
