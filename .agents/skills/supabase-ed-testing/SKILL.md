# Supabase ED Testing

## 目的

依 `USER_STORIES.md` 的 Given-When-Then AC 撰寫可重現的 Vitest 與 Playwright 測試。

## AC 映射

- 每個測試名稱以 AC ID 開頭，例如 `AC 2.1.2 Given SpO2 為零 When ... Then ...`。
- 每條 Scenario 至少有一個正常路徑與至少兩個異常／邊界路徑。
- 不得只斷言物件存在、函式存在或畫面可見但沒有驗證需求行為。

## Vitest

- 測試 service 轉換後的實際資料，不測 mock 是否被呼叫。
- 登入測試驗證一般性錯誤、必填欄位、停用帳號及工作階段保存／清除。
- 生命徵象測試驗證缺漏、`NaN`、無窮值、零、上下限及成年／兒童範圍。
- 預測測試驗證有效風險、不合法風險、有效轉房類別、缺漏及無法解析格式。
- Supabase 輸入採用 `rest/v1/ed_visits` 的 PostgREST 關聯格式。

## Playwright

- 在進入頁面前透過 `page.route('**/rest/v1/ed_visits**')` 提供資料。
- mock 回傳值可含：

```json
[
  {
    "visit_id": 9101,
    "patient_id": 1,
    "triage_degree": 2,
    "complaint": "胸悶",
    "arrival_time": "2026-12-14T08:12:00",
    "patients": [{"patient_id": 1, "patient_name": "測試病患甲", "gender": "女", "age": 64}],
    "vitals": [{"t": 37.2, "hr": 118, "rr": 26, "sbp": 92, "dbp": 61, "spo2": 91, "measured_at": "2026-12-14T08:12:00"}],
    "predictions": [{"prediction_id": 9101, "serious_risk_pct": 82, "admit_distribution": "{\"Ward\":\"60%\",\"Discharged/Other\":\"40%\"}", "created_at": "2026-12-14T08:12:00"}]
  }
]
```

- 生命徵象異常包括缺漏、`null`、文字無效值、`0`、超出合理範圍；不得讓頁面崩潰，也不得轉成有效測量。
- 網路失敗時驗證可理解狀態、重新整理提示與已快取資料保留。
- 登出後重新整理或開啟受保護路徑，驗證工作階段失效且不顯示病患資料。
- 禁止使用手動 skip、空洞斷言或只驗 `page.url()` 成功而沒有驗證需求資料。
