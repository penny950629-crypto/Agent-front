# PR Review Checklist

自動執行以下四關；未完成或證據不足不得宣告合併。

## 1. 需求與 AC 審查

- 檢查變更是否位於 `USER_STORIES.md` 已定義範圍。
- 列出受影響 User Story／AC ID。
- 逐條確認 Given-When-Then 與實作行為一致。
- 檢查是否洩漏帳號存在、顯示錯誤欄位或顯示虛構模型數值。

## 2. 測試腳本對齊度審查

- 統計 `*.test.ts` 與 `*.spec.ts` 檔案數及案例數。
- 確認測試名稱以 AC ID 開頭。
- 確認每條 AC 有正常路徑及至少兩個異常／邊界路徑。
- 確認 mock 使用 Supabase `ed_visits` 格式。
- 搜尋 conflict marker、`any`、`toBeDefined()`、`assert is not None`、`skip()`、`fixme()` 或手動 skip。

## 3. 測試執行真實性

- 實際執行 `npm test`、`npm run test:e2e`、`npm run lint`、`npm run build`。
- 後端於正確目錄執行 `pytest` 或明確回報環境／目錄缺失。
- 報告 pass、fail、skip 的實際數字，不得補報或宣稱未執行的成功。
- Playwright 必須由 `npm run test:e2e` 啟動；不得只執行預覽或純單元測試後視為完成。

## 4. 合併裁決

- 任一需求缺漏、測試空洞、無法執行必要驗證或存在產品回歸時不得合併。
- 必要驗證全部通過且無相關風險時可合併。
- 無法驗證後端或環境時，合併裁決應為「有條件保留／需修正」並列明限制。
