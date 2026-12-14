# ED-DSS 專案開發與測試規範

- 技術棧：前端使用 React + TypeScript + Vite + Supabase，後端使用 FastAPI + pytest。資料庫與身分驗證不得使用 Firebase。
- 登入介面員工編號欄位的 placeholder 必須為「請輸入員工編號」。
- 前端資料存取集中於 `src/services`；元件不得直接呼叫 Supabase 或 fetch。
- 生命徵象、風險、轉房預測等模型結果不得由前端推論或捏造；缺漏或無效資料不得顯示為有效數值。
- 醫療資料僅可使用去識別化或模擬資料，不得提交真實病患個資或 `.env`。
- TypeScript 禁止 `explicit any`，不得使用 `@ts-ignore` 繞過型別。
- 所有新增或修改的測試名稱須以對應的 `USER_STORIES.md` AC ID 開頭（例如 `AC 2.1.2`）。
- 測試必須逐條對照 Given-When-Then；至少覆蓋正常路徑與兩個異常／邊界路徑。
- 禁止虛無斷言，例如單獨使用 `toBeDefined()`、`toBeTruthy()`、`assert is not None`，或只驗證函式存在。
- 禁止手動 `skip`、註解停用測試、`fixme` 或將失敗轉為通過。
- 斷言須驗證可觀察行為、精確輸出、錯誤狀態或資料不洩漏，不得只驗實作型別。
- Playwright 的 Supabase mock 僅可回傳 PostgREST 格式資料；`ed_visits` 關聯格式包含 `patients`、`vitals`、`predictions` 陣列或物件。
- Vitest 單元測試使用實際 service／utility 行為，不得 mock 實作後只斷言 mock 被呼叫。
- UI 使用台灣醫療繁體中文及「檢傷分類」「生命徵象」「病歷號」「急診室」等用語。
