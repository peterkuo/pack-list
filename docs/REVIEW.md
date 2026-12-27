# pack-list Review（`v001 · Beta`）

- **日期**：2026-12-27
- **範圍**：全站 580/580 收官體檢修繕（`R154` `#toast` `popover="manual"` 隱藏防護）

## 發現與修繕項目

1. **`R154` `#toast` 隱藏防護（`popover-overrides-hidden`）**：`style.css` 原先對 `#toast` 直接設定 `display: flex`，缺少 `:not(:popover-open):not(.show) { display: none; }`，可能覆蓋 Popover 預設隱藏行為。已補上 `#toast:not(:popover-open):not(.show) { display: none; }`，消除 `stability-lint` 錯誤。
2. **本機 Git 初始化**：接手時資料夾尚未初始化 `.git`，經全數自動化驗收通過後已補執行 `git init -b main` 並建立乾淨首次提交（`v001 · Beta`），留待常駐窗口「GH 發布員」單線建倉、啟用 Pages 與正式上架。
3. **保留未更動之非阻斷警示（2 項 warn）**：
   - `index.html:51`（`header-language-select`）：頂列保留 `<select id="language">` 供 `en` / `zh-TW` 快速切換（涉及版面調整，留待後續設計確認）。
   - `index.html:282`（`missing-webapps-link`）：「？」彈窗尚無 `#moreApps` 回主頁連結（留待下一輪合規拉齊處理）。

## 驗證結果（`v001 · Beta`）

- `node tools/prepare-preview.mjs`：`Preview v001`（重建 `offline.html`，PASS；因尚無 `origin/main` 遠端倉，依 `prepare-preview.mjs` 首發規則維持 `v001`）
- `node --test tools/verify.mjs`：**20 / 20 PASS**
- `node ..\webapp-kit\tools\stability-lint.mjs pack-list`：**0 error(s), 2 warn(s)**
- `node ..\webapp-kit\tools\stability-smoke.mjs pack-list`：**8 / 8 gates PASS**

## 未驗項目與限制

- 尚未建立 GitHub 遠端倉與 Pages，未進行線上正式站與實機（iOS Safari / Android Chrome）驗收。
- Beta 期品項庫與生成器為 `en` + `zh-TW` 雙語；轉正前須補齊其餘 16 語系與 5 角色 Persona QA。
