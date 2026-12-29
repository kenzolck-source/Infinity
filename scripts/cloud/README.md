# 主神空間 · 雲端存檔維護

遊戲與影片由 [GitHub Pages](https://kenzolck-source.github.io/Infinity/) 發佈。只有玩家主動啟用或配對，瀏覽器才會呼叫存檔服務。一般遊戲更新沿用同一個網址及三個本機存檔鍵，按專案的 `scripts/publish-version.ps1` 發佈即可。該腳本不會發佈 Worker，也不會修改 D1、AWS、VPN 或 DNS。

## 故障處理

- 查看 Cloudflare 控制台的 **Workers & Pages → infinity-saves-v1 → Metrics** 和該服務綁定的 D1 使用量。額度按帳戶計，還要看帳戶總量。請查閱 [Workers 限額](https://developers.cloudflare.com/workers/platform/limits/)、[Workers 收費](https://developers.cloudflare.com/workers/platform/pricing/) 及 [D1 收費](https://developers.cloudflare.com/d1/platform/pricing/)。
- 每次操作先寫入本機。一般連續操作每十秒最多合併上傳一次，切到背景會嘗試提前送出。網絡恢復或切回前景時會核對進度，閒置不會持續輪詢。手動同步、回到遊戲、跨域預檢、配對、重試與衝突處理可產生額外請求。每次請求與 D1 讀寫行數是不同的指標。
- 遇到服務失聯，可先確認玩家裝置仍能儲存，保留本機資料和 JSON 備份，復原後再同步。請勿要求玩家傳送私人配對碼、請求標頭、瀏覽器儲存內容或個人存檔。
- 若新版本發生異常，先以相容原有資料格式的 Worker 版本回滾。保留原資料庫、資料表及路由。新舊瀏覽器可能同時在線，改動格式時保留舊版讀寫支援。

## 服務範圍

- 獨立 Worker `infinity-saves-v1` 使用現有 workers.dev 子網域。入口為 [worker.mjs](worker.mjs)，相容日期 `2026-12-29`。以原有的 `DB` 綁定連接 D1。[schema.sql](schema.sql) 只需在新環境初始化一次。更新 Worker 前比對現有綁定及部署版本，保留現有資料庫識別碼。
- 保留兩個限速綁定。每個位置按 IP 計，`TRAFFIC` 每 60 秒 180 次，`ENROLL` 每 60 秒 12 次，首次建立與兌換分開計。限速用於減少濫用，無法封頂帳戶費用。環境間請使用獨立的命名空間。保持調用日誌關閉，避免在錯誤記錄、預覽或測試報告留下私密資料。
- 修改後端時，在同名 Worker 更新模組並保留上述綁定。先跑本機測試，更新後以測試資料跑一次線上測試。若遷移網站，同步修改 [客戶端](../../src/cloud-transport.js) 的服務及配對網址、[Worker](worker.mjs) 的來源白名單、測試網址與應用程式分享入口。
- 玩家裝置保存連接資料。每次配對使用五分鐘內有效的一次性代碼，配對網址的代碼放在片段中，確認後才兌換。使用者可以停用當前代碼。D1 每位玩家只有一行，加密存檔包含使用中的欄位和全部三欄。服務端只按驗證憑證摘要找資料，無法從角色名取回金鑰。
- `GET /v1/save` 支援條件讀取。`PUT` 建立時要求不存在，更新及 `DELETE` 需符合舊版本。遇到競爭寫入，裝置會重新讀取並逐欄比對。同欄有衝突便要求選擇，解決前自動保存兩份本機備份。有效加密請求內容最多 768 KiB，解壓上限 16 MiB。

## 驗證

在專案根目錄使用支援 `node:sqlite` 的 Node.js。瀏覽器測試使用 Playwright，外部安裝可指定 `PLAYWRIGHT_PATH` 和 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`。

```sh
node scripts/cloud/store-test.mjs
node scripts/cloud/worker-test.mjs
node scripts/cloud/sync-test.mjs
node scripts/cloud/sync-test.mjs --webkit
```

預設使用記憶體中的測試資料庫。測試會建立獨立瀏覽器環境，覆蓋首次接續、三欄合併、離線重連、衝突備份、寫入後失聯、欄位遺失、預演隔離及解除連接。可加 `--site` 讀取已發佈的遊戲。只有明確加上 `--live` 才會連接正式存檔服務，建立隨機測試資料並於測試結束清除，例如 `node scripts/cloud/sync-test.mjs --site --live`。正式連線測試會用到少量帳戶額度。
