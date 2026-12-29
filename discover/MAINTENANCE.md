# NightFrame Studio 公開作品索引維護規格 V1.0

- 索引只收已實際公開、已授權刊出的小說／隨筆／遊戲；商品以正式公開商品頁為準。草稿、試驗入口、私有專案、帳號資訊、內部測試資料、付費下載檔一律排除。
- 作品主資料：`/nightframe-fiction/discover/catalog.json`，對應 `discover/index.html` 的人讀索引、`discover/cards/<id>.md` 可下載資料卡；各自站的 `sitemap.xml` 和 `llms.txt` 只收已公開且可讀的入口。
- 新作品沿既有發行流程先確認原文與作者、公開 URL、可驗證摘要、資源及配圖；沿用編號（shiyu-NNN、muse-NNN、novel-NN、game-…、book-…）。未確認的日期、年齡、授權、測試、價格不猜填。
- 頁面既有正文、互動、遊戲與存檔不變；新增唯一 canonical、meta description（已有則保留）、OG 分享資訊及符合可見內容的 JSON-LD；出處、相關作品與可下載資源保留永久連結。資料卡可含相同公開隨筆正文；小說以閱讀入口及不劇透介紹為主。小黑原圖若為嵌入 WebP，另存相同位元組為分享圖，不重畫。
- 共用卡片 CSS/JS：`/nightframe-fiction/discover/card.css`、`card.js`，資料卡下載連結必須一直可用；複製失敗時提供清楚提示，不存取私人帳戶、不會直接呼叫任何外部 AI、無新增追蹤。
- 推送前核對 main HEAD、無重複 ID、每一個新 URL 與資源存在、正文和遊戲檔未被改、JSON-LD/JSON/XML 有效、手機與桌面可讀、卡片及下載操作；先確認候選並依有效 Owner 授權更新，公開讀回與部署回執為準。定期更正商品價格，以商店當下為準；不填未證實商用或 AI 訓練授權，不複製付費檔內容。
- GitHub Pages 專案路徑內 robots.txt 不是網域根規則；只提供各專案 sitemap，不自行修改 host 根。llms.txt 是額外人／機器導覽，不保證排名或 AI 推薦。

- 已公開可列印商品另有獨立雙語介紹頁（discover/products/<slug>/），需同步 catalog.json 的 detail_url、人讀索引、資料卡與 sitemap/llms，商品實際資訊以公開正式頁為準。付款、完整付費檔及授權仍留在商店。避免虛構評分、商品保證或把導覽頁標成自家結帳頁。
