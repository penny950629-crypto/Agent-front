# AI 輔助急診決策系統 (ED-DSS) 系統架構與工程規範

## 0. 本次專案範圍（Scope）

**本次僅實作「首頁：當前候診名單 (Dashboard)」。**

* **範圍內：**
  * 登入（示範帳號）
  * 首頁「當前候診名單」：依檢傷級別篩選、顯示生命徵象、顯示 AI 惡化風險預測並排序
* **範圍外（不實作、不測試、不列入驗收）：**
  * 進入看診頁（含 XAI 判斷依據、處置建議、採納回饋）
  * 管理、病歷、統計、設定等其他頁面
* 範圍外的功能若程式碼仍存在，不得出現在導覽列，也不得列入測試與驗收條件。

---

## 1. 核心技術棧
* **前端框架：** React, Vite, TypeScript, Tailwind CSS
* **後端邏輯與 API：** Python (FastAPI)
* **AI 決策引擎：** Random Forest、KNN、XGBoost（惡化風險預測）
* **資料庫：** Supabase（儲存去識別化的模擬病患資料；前端以 Supabase client 讀取，需啟用 RLS 限制權限）

---

## 2. 目錄結構與職責分工

├── Agent-front/             # React 前端專案
│   ├── src/
│   │   ├── components/      # UI 元件（候診名單、檢傷級別標籤等）
│   │   ├── services/        # 集中管理資料存取（Supabase 讀取與呼叫後端 API），元件不得自行發出請求
│   │   └── utils/           # 前端工具（時間格式化、顏色判定）
│   └── e2e/                 # Playwright E2E 測試
│
├── Agent-backend/           # Python FastAPI 後端（請依實際內容補充子資料夾）
│   └── main.py              # API 路由：GET /、GET /api/predictions、POST /api/run-agent
│
└── .env                     # 環境變數（Supabase 金鑰），嚴禁上傳 GitHub

---

## 3. 架構核心原則
1. **資料存取集中：** 前端所有資料存取（Supabase 讀取、後端 API 呼叫）一律集中在 `src/services`，
   元件不得直接建立連線或自行 fetch。API 基底網址與 Supabase 設定統一從環境變數讀取。
2. **AI 推論集中於後端：** Random Forest、KNN、XGBoost 的預測邏輯放在後端，
   前端只顯示結果，不得在前端自行計算或編造風險機率。
3. **金鑰與權限：** 前端只能使用 Supabase publishable key，資料保護依靠資料表的 RLS 規則；
   service role key 與任何密鑰只能放在後端 `.env`，嚴禁寫入前端程式碼或上傳 GitHub。
4. **不得編造資料：** 畫面上的風險數字必須來自後端回傳，不得由前端自行產生；示範資料須明確標示。
5. **醫療資料安全：** 不得存放真實身分證字號或姓名，測試一律使用假資料。
---

## 4. 醫療在地化與繁體中文用語規範
（維持原本的對照表，並刪除所有 `[cite: ...]` 標記）