# X 專家文章整理

這是一個純靜態網站，用來整理 X（Twitter）股票專家發布的文章與貼文，並標示每篇偏向**偏多**、**偏空**，或**中性／未表態**，供閱讀台股資訊時對照。

**不構成投資建議。**

## 目前狀態

**專家篩選名單已交付，共 13 個帳號。** 文章／貼文資料尚未提供。

- `data/experts.json` 只包含交付名單中的 13 位專家。
- `data/posts.json` 目前是空陣列 `[]`。
- 文章區在沒有文章時顯示「尚無已收錄文章」。
- 不要自行撰寫或推測任何文章、摘要、引述或立場。之後會另外提供已查證的文章資料。
- 不要加入名單以外的帳號，也不要放入示範用的假文章。

本儲存庫目前為**私人**。公開與否尚未決定。請勿把儲存庫改成公開，也請勿啟用會讓內容公開的 GitHub Pages 發布。

## 網站頁面

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 整理一覽。可依專家、日期、立場、台股標的組合篩選。 |
| `experts.html` | 依專家瀏覽。列出已交付的專家與帳號連結。 |
| `post.html?id=貼文ID` | 單篇整理，含立場判斷依據。 |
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

不要加入名單以外的帳號。

### `data/posts.json`

收錄的文章與貼文。已查證資料提供前必須維持：

```json
[]
```

每一筆至少包含下列欄位：

| 欄位 | 說明 |
| --- | --- |
| `id` | 原文貼文 ID。建議直接使用 X 貼文 ID，方便去重。 |
| `expertName` | 專家名稱。 |
| `xHandle` | X 帳號，不含 `@`。 |
| `publishedAt` | 發布時間。使用台北時間 ISO 8601，並標示 `+08:00`，例如 `2026-12-28T09:30:00+08:00`。 |
| `sourceUrl` | 原文連結。 |
| `summary` | 重點摘要。只整理實際讀到的內容。 |
| `tickers` | 涉及的公司或台股標的，可多個。每筆含 `code`（代號）與 `name`（名稱）。沒有明確標的時用 `[]`。 |
| `stance` | 立場。使用 `bullish`（偏多）、`bearish`（偏空）或 `neutral`（中性／未表態）。 |
| `stanceBasis` | 判斷立場的依據。包含 `quote`（引用原文關鍵句）與 `sourceUrl`（該句來源連結）。 |
| `publicOnly` | 布林值。`true` 表示僅整理付費牆外的公開部分。 |
| `collectedAt` | 收錄時間。同樣使用台北時間 ISO 8601，並標示 `+08:00`。 |

單筆範例格式如下。這只是欄位說明，**不是**已收錄的真實或示範文章；在已查證資料提供前不要把這段寫進 `data/posts.json`。

```json
{
  "id": "原文貼文ID",
  "expertName": "專家名稱",
  "xHandle": "X帳號不含@",
  "publishedAt": "2026-12-28T09:30:00+08:00",
  "sourceUrl": "https://x.com/X帳號不含@/status/原文貼文ID",
  "summary": "重點摘要",
  "tickers": [
    { "code": "代號", "name": "名稱" }
  ],
  "stance": "neutral",
  "stanceBasis": {
    "quote": "原文關鍵句",
    "sourceUrl": "https://x.com/X帳號不含@/status/原文貼文ID"
  },
  "publicOnly": true,
  "collectedAt": "2026-12-28T18:00:00+08:00"
}
```

立場標示：

- `bullish`：偏多
- `bearish`：偏空
- `neutral`：中性／未表態。原文沒有明確方向，或無法判斷時使用。

## 如何新增一篇，並避免重複收錄

1. 只收錄 `data/experts.json` 名單內的專家。
2. 打開 `data/posts.json`。
3. 先檢查是否已收錄同一篇：
   - 以原文貼文 ID（`id`）判斷；或
   - 以原文連結（`sourceUrl`）判斷。
4. 若 `id` 或 `sourceUrl` 已存在，不要再新增一筆。若內容有更新，只修改既有那一筆。
5. 若尚未收錄，在陣列末端新增一筆，欄位依上表填寫。只寫入已查證內容，不要自行推測摘要、引述或立場。
6. 時間一律寫成台北時間，並加上 `+08:00`。
7. 立場必須能回到原文關鍵句；把該句放進 `stanceBasis.quote`，並附上該句來源連結。
8. 若只能看到付費牆外的公開部分，將 `publicOnly` 設為 `true`，摘要也不要補寫未公開內容。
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
