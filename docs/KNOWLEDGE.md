# pack-list 專案知識庫

> 最後壓縮日期：2026-12-26（初始建立）
> 本檔為 `pack-list` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 提供免登入、免訂閱、零廣告、100% 離線即開的行李打包清單（PackList），取代逼註冊與鎖住自訂清單／多行程模板的付費 App（PackPoint / Packr）。

### 🏛️ 不可動憲法原則
- 100% 純前端靜態網頁（零後端、零 CDN、零廣告、零上傳），資料與模板僅存於本機，必備一鍵 JSON 備份還原與離線單檔 HTML。
- 開箱即有互動式預設範例行程（東京秋日輕旅行），首屏 1 秒即可體驗勾選與重量加總。
- 嚴格遵守 `webapp-kit` 版號與署名規範：`version.js` 維持三位數 `v001`，試作期頁首低調顯示 `v001 · Beta` 與純文字 `by TaiOne`。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「直接依專業判斷完成實作、自動化測試驗收、本機 Git 首次提交、填妥多語目錄名稱與交接文件（標註待 GH 發布）、登記 Local 清單並釋放鎖，無需中途停下詢問」
- `2026-12-26`：「逼登入且自訂清單與多趟行程模板都要付費訂閱 → 依天數氣候與活動一鍵生成可勾選行李清單＋重量加總＋本機模板匯出」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜重量單位儲存精度｜內部統一以整數公克（`g`）儲存單件重量與行李限重，`kg/g` ↔ `lb/oz` 僅於顯示與輸入時換算｜優點是反覆切換單位零浮點誤差；小於 1 kg 自動顯示 `g`（或 `<16 oz` 顯示 `oz`）避免護照顯示 `0.0 kg`。
- `2026-12-26`｜Beta 語系範圍｜`v001 · Beta` 期間 `i18n.js` 與 `catalog-data.js` 提供完整繁中（`zh-TW`）與英文（`en`），`locales.js` 保留全 18 語系外殼／安裝說明／歷史版本／意見回饋與阿拉伯文 RTL；`tools/directory-names.json` 已填妥全 18 語系名稱｜轉正移除 `Beta` 前須補齊其餘 16 語系品項庫並通過 5 角色 Persona QA。
- `2026-12-26`｜`offline.html` 與 `history.mjs` 靜態限制｜封存器會掃描 `/(?:href|src)\s*=/i` 與裸 `localStorage` 字樣｜所有打包進單檔的 JS 不可出現 `src =` 變數名，且僅呼叫 `localStorage.getItem/setItem/removeItem`。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-26`｜雙欄桌面 + 三分頁手機｜桌面（`1280×800`）左側顯示行程設定與模板備份、右側顯示統計與清單；手機（`390×844`）採 `打包清單／行程設定／模板備份` 三分頁，預設停在已有範例的「打包清單」確保首屏即有價值。
- `2026-12-26`｜重新生成保留自訂品項｜點擊「一鍵生成行李清單」時自動保留 `custom: true` 品項並提供 Undo Toast，避免誤覆蓋使用者補上的個人物品。
- `2026-12-26`｜純 Node SDF PNG 圖示｜使用 `node:zlib` 產生抗鋸齒行李箱＋勾號圖示（180/192/512），零外部素材與授權風險。

### 踩坑與解法
- `2026-12-26`｜`offline.html` 正則誤報 `const src =`｜根因：`verify.mjs` 與 `history.mjs` 以 `/(?:href|src)\s*=/i` 阻擋外連屬性；解法：改名 `const input =`（`[promote:family]` 若常見可提示）。
- `2026-12-26`｜Edge 無頭啟動 `exit 0`｜根因：Windows Edge 委派子程序並將除錯位址寫入 `DevToolsActivePort`；解法：帶 `--disable-features=msEdgeStartupBoost` 並輪詢 `DevToolsActivePort`。
- `2026-12-27`｜`R154` `#toast` `popover="manual"` 隱藏防護｜`#toast` 直接設定 `display: flex` 缺少 `:not(:popover-open)` 會被 `stability-lint` 判為 `popover-overrides-hidden`；補上 `#toast:not(:popover-open):not(.show) { display: none; }` 即可兼顧動畫與 Top-Layer 隱藏語意。

### 🚫 故意不做／已否決方案
- `2026-12-26`｜不做帳號登入、雲端同步或天氣 API｜守住零上傳、免金鑰、100% 離線與零維運成本紅線；由使用者直接選氣候與雨天即可 1 秒生成。
- `2026-12-26`｜不使用 emoji 充當主介面圖示｜對齊 `TASTE.md`，全介面採用統一線條感 inline SVG。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
