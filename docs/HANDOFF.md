# pack-list 專案交接

> **狀態：本機已驗收提交，待 GH 發布員單線建倉與 Pages 發布**

## 目標與使用情境

- 產品：**行李打包清單 PackList**（9 人陪審團公投榜 Top 100 #028｜旅遊戶外天文與交通）。
- 對標：PackPoint / Packr 的 80/20 純淨離線替代方案。
- 痛點解法：免登入、免訂閱、零廣告、3 秒即開，依行程天數、氣候、雨天、洗衣、出國與 8 種活動一鍵生成可勾選清單，即時加總重量並支援隨身／託運分開統計與無限本機模板＋JSON 備份還原。
- 地區分類：**(C) 可泛化工具**（不標記硬地區 `data-region`）。

## 施工前查核與適用條件（2026-12-26）

- 已閱讀 `C:\projects\webApp\AGENTS.md`、`webapp-kit/AGENTS.md`、`START.md`、`publishing.md`、`docs/TASTE.md`、`legal.md`、`languages.md`。
- 裝置策略：全裝置 RWD（桌面 `1280×800` 雙欄＋手機 `390×844` 三分頁）。
- 硬體／權限：無須相機／麥克風／GPS／COOP/COEP／大型模型；純前端零外部依賴，iOS Safari 友善。
- 分享歸類（R053）：屬帶參數生成器／清單工具，主頁摘要區提供「分享清單」與工具列「複製文字」（僅純文字清單，零個人上傳或隱私外洩）。
- 授權範圍：使用者當次明確授權本機實作、測試、首次本機 `git commit`、登記 Local 清單並釋放鎖；**嚴守新 App 首發 GH 單線解耦**，未執行 `gh repo create`、未推送 GitHub、未修改 `webApps`。

## 檔案分工、資料保存、版本與快取機制

- `index.html` / `style.css` / `app.js`：主介面、無印極簡風格、狀態引擎、Sanitizer、Undo Toast、模板與 JSON 匯出匯入。
- `catalog-data.js`：7 大分類、4 氣候、8 活動、4 組行李限重預設、~70+ 筆含寫實公克單重的智慧規則與 4 組精選起始模板。
- `i18n.js`：`v001 · Beta` 完整 `en` + `zh-TW` 雙語介面字典；`locales.js` 保留全 18 語系外殼／安裝說明／歷史版本／意見回饋與 `ar` RTL。
- `version.js`：`const RELEASE = 'v001';`（頁首顯示 `v001 · Beta` 與純文字 `by TaiOne`）。
- 本機儲存鍵：`pack-list.language`、`pack-list.state`、`pack-list.templates`（全經 sanitizer 驗證；僅用 `localStorage.getItem/setItem/removeItem`，完全相容 `tools/history.mjs` 隔離封存）。
- 快取與更新：`sw.js` 區分 `browser`（自動查版）與 `manual`（主畫面手動更新）快取，已納入 `./catalog-data.js` 與 `./i18n.js`。

## 單檔離線版產生與驗收、授權和素材來源

- 單檔產生：`node tools/prepare-preview.mjs` → `offline.html`（已嵌入 MIT 全文、同版 `v001`、保留精確回饋連結白名單，零外部 CDN／統計腳本）。
- 授權與素材：詳見 `docs/RIGHTS.md`；MIT License（2026 TaiOne）；圖示由 `tools/icons.mjs` 純 Node SDF 產生，UI 圖示皆為原創 inline SVG。

## 共用測試清單與 GH 公開目錄狀態

- `tools/directory-names.json`：已填妥全 18 語系在地公開名稱（繁簡中文皆含中文，通過 `validateDirectoryNames`）。
- Local `catalog.mjs`：完成後已登記 `--add pack-list` 與 `--refresh`（見最終回報）。
- GitHub 公開 `webApps` 目錄：**待 GH 發布員單線建倉、啟用 Pages 與投遞 `directory-queue`**。

## 預定 GitHub 儲存庫與正式網址（待 GH 發布員執行）

- 儲存庫名稱：`<owner>/pack-list`（預期 `peterkuo/pack-list`，公開，分支 `main`，Pages 來源 `main` 根目錄）
- 預期正式網址：`https://peterkuo.github.io/pack-list/`
- GoatCounter 固定路徑：`/pack-list/`（端點 `https://taione.goatcounter.com/count`，僅正式站線上頂層頁面觸發一次）
- 英文 About 建議：`Generate a checkable packing list by days, climate and activities with live weight totals and offline JSON templates. Zero login, zero ads.`
- `webApps` 總覽建議標籤：**`Beta`**；分類：旅遊戶外天文與交通（`(C)` 無硬地區標記）。

## 本機預覽、測試與建置指令

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## 已測項目與結果、實機待測項目

- `node --test tools/verify.mjs`：**20 / 20 PASS**（含 18 語系外殼＋雙語 `i18n.js`、生成器邏輯、單檔離線、SW 快取、GoatCounter 隔離、無重複 ID、無孤兒控件、`directory-names.json` 18 語驗證、`history.mjs` 封存隔離）。
- `webapp-kit/tools/stability-lint.mjs pack-list`：**0 error(s), 2 warn(s)**（`2026-12-27` 已修掉 `R154` `#toast` `popover-overrides-hidden`；保留 `header-language-select` 與 `missing-webapps-link` 兩項非阻斷提醒）。
- `webapp-kit/tools/stability-smoke.mjs pack-list`：**8 / 8 gates PASS**（`2026-12-27` 走 `concurrency-gate.mjs` 通過）。
- 體檢紀錄：見 [docs/REVIEW.md](REVIEW.md)（`2026-12-27` 補齊本機 `git init -b main` 與首次提交 `v001 · Beta`，已投遞 `directory-queue` `pending`，無遠端倉留待 GH 發布員單線建倉與 Pages 發布）。
- **實機待測項目（未驗證）**：iOS Safari / iPadOS 加入主畫面、頂端安全區與動態島實機視覺、Android Chrome 安裝與斷網重開、系統原生 Web Share 面板、正式站 GoatCounter 入帳。

## 已知限制與下一步

- Beta 期僅 `en` + `zh-TW` 具備完整品項與生成器翻譯；移除 `Beta` 轉正前須補齊其餘 16 語系品項庫並通過 5 角色 Persona QA。
- 下一步：交由常駐窗口「GH 發布員」依序執行 `gh repo create`、推送 `main`、啟用 Pages、線上驗收與投遞 `directory-queue`。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T10:06:13.123Z
- **GitHub 儲存庫**：https://github.com/peterkuo/pack-list（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/pack-list/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs pack-list --sync --queue` 投遞至 `webApps` 待合批收錄。

## 2026-12-28 · v002 · 修繕交接

- 行李清單跨分頁整份覆寫會遺失後寫前的項目。R204 每次保存依 ID 與上次內容比對，在 Web Locks 內重讀並合併變更，同欄衝突由使用者選擇。雙頁預開，驗正反序、同時新增、修改、刪除、復原與重載。兩輪保留四筆自訂物品，重生與單位互換不遺失。以整數克半進位，8505g 顯示 8.51kg，差額 1.51kg 並列 1505g，另驗正負 5g。說明補 18 語目錄連結。雙端各十輪同步新增，每輪再寫入第二組。補驗同名衝突、61 份模板儲存及匯入，重複匯入另配 ID，未截斷舊資料。行動版收合新增及批次功能，首筆可直接勾選。
- 保留 v001 歷史及原有語系，修復版僅本機提交。待獨立驗收通過後由發布員更新 Pages 與上架。
- verify 與回歸 25 項通過，strict lint 0 error / 0 warn，smoke 8/8。Edge 1280×800、390×844 觸控模擬與單檔截圖，2.1 內評 93 分，零 P0／P1。
- R105、R110、R099、R053、R203 通過。手機首屏可直接勾選，勾選和刪除均為 44×44。雙端均驗模板 61 → 61 → 62，正逆序和同時新增、拒絕同欄衝突、重載與復原通過。P2 為衝突欄位稱呼與折疊選單說明仍可改善。

## v003 回歸檢查

欄位順序不同但值相同不應觸發多分頁衝突。保留真正的修改與刪除衝突提示。網頁與離線版都須可操作。
