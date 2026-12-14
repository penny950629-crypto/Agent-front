import { expect, test, type Page } from '@playwright/test';

<<<<<<< HEAD
test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/ed_visits**', (route) =>
=======
const apiUrl = 'http://127.0.0.1:8000/api/predictions';

const patients = [
  {
    prediction_id: 9101,
    excel_row_id: 1,
    patient_name: '測試病患甲',
    triage_degree: 2,
    serious_risk_pct: 82,
    admit_distribution: '{Discharged/Other": "82%"}"',
    arrivalTime: '08:12',
    medicalRecordNo: 'DEMO-TEST-001',
    gender: '女',
    age: 64,
    complaint: '胸悶',
    t: 37.2,
    hr: 118,
    rr: 26,
    sbp: 92,
    dbp: 61,
    spo2: 91,
  },
  {
    prediction_id: 9102,
    excel_row_id: 2,
    patient_name: '測試病患乙',
    triage_degree: 3,
    serious_risk_pct: 60,
    admit_distribution: '{Ward": "60%"       Discharged/Other: "40%"}"',
    arrivalTime: '08:24',
    medicalRecordNo: 'DEMO-TEST-002',
    gender: '男',
    age: 38,
    complaint: '發燒',
    t: 38.6,
    hr: 104,
    rr: 21,
    sbp: 118,
    dbp: 76,
    spo2: 95,
  },
];

test.beforeEach(async ({ page }) => {
  await page.route(apiUrl, (route) =>
>>>>>>> be4b2107d07afe51f6dd9fb0dfe20539b97f6a60
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          visit_id: 9101,
          patient_id: 1,
          triage_degree: 2,
          complaint: '胸悶',
          arrival_time: '2026-12-14T08:12:00',
          patients: [{ patient_id: 1, patient_name: '測試病患甲', gender: '女', age: 64 }],
          vitals: [{ t: 37.2, hr: 118, rr: 26, sbp: 92, dbp: 61, spo2: 91, measured_at: '2026-12-14T08:12:00' }],
          predictions: [{ prediction_id: 9101, serious_risk_pct: 82, admit_distribution: '{Discharged/Other": "82%"}"', created_at: '2026-12-14T08:12:00' }],
        },
        {
          visit_id: 9102,
          patient_id: 2,
          triage_degree: 3,
          complaint: '發燒',
          arrival_time: '2026-12-14T08:24:00',
          patients: [{ patient_id: 2, patient_name: '測試病患乙', gender: '男', age: 38 }],
          vitals: [{ t: 38.6, hr: 104, rr: 21, sbp: 118, dbp: 76, spo2: 95, measured_at: '2026-12-14T08:24:00' }],
          predictions: [{ prediction_id: 9102, serious_risk_pct: 60, admit_distribution: '{Ward": "60%"       Discharged/Other: "40%"}"', created_at: '2026-12-14T08:24:00' }],
        },
      ]),
    }),
  );
});

async function signIn(page: Page, username = 'D1001', password = 'demo123') {
  await page.goto('/');
<<<<<<< HEAD
  await page.getByPlaceholder('請輸入員工編號').fill(username);
  await page.getByPlaceholder('請輸入密碼').fill('demo123');
=======
  await page.getByPlaceholder('請輸入帳號').fill(username);
  await page.getByPlaceholder('請輸入密碼').fill(password);
>>>>>>> be4b2107d07afe51f6dd9fb0dfe20539b97f6a60
  await page.getByRole('button', { name: '登入' }).click();
}

test('AC 1.1.1 Given 醫師輸入有效員工帳密 When 提交登入 Then 顯示正確醫師身分及候診首頁', async ({ page }) => {
  await signIn(page);

  await expect(page.getByRole('heading', { name: '急診臨床決策輔助系統' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '當前候診名單' })).toBeVisible();
  await expect(page.getByText('登入：楊子孟')).toBeVisible();
});

test('AC 2.1.1 Given 候診 API 回傳有效資料 When 醫師載入及篩選清單 Then 顯示正確欄位並只保留符合檢傷級別者', async ({ page }) => {
  let predictionRequests = 0;
  page.on('request', (request) => {
    if (request.url() === apiUrl) predictionRequests += 1;
  });

  await signIn(page);

  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('DEMO-TEST-001')).toBeVisible();
  await expect(page.getByText('胸悶')).toBeVisible();
  await expect(page.getByText('級數 2')).toBeVisible();
  await expect(page.getByText('37.2', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: '二級 1 人' }).click();
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('測試病患乙')).toHaveCount(0);
  expect(predictionRequests).toBeGreaterThan(0);
});

<<<<<<< HEAD
test('其他頁面路徑會回到首頁候診清單', async ({ page }) => {
  await signIn(page);
  await page.goto('/records');

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { name: '當前候診名單' })).toBeVisible();
});

test('管理員登入後也只會看到首頁並可從右上角登出', async ({ page }) => {
  await signIn(page, 'admin');

  await expect(page.getByRole('heading', { name: '當前候診名單' })).toBeVisible();
  await expect(page.getByRole('button', { name: '登出' })).toBeVisible();
  await page.getByRole('button', { name: '登出' }).click();
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
});

test('AC 1.2：不存在的帳號與錯誤密碼顯示相同錯誤', async ({ page }) => {
=======
test('AC 1.1.2 Given 不存在帳號或錯誤密碼 When 登入失敗 Then 顯示相同的一般錯誤', async ({ page }) => {
>>>>>>> be4b2107d07afe51f6dd9fb0dfe20539b97f6a60
  await page.goto('/');
  await page.getByPlaceholder('請輸入員工編號').fill('D9999');
  await page.getByPlaceholder('請輸入密碼').fill('demo123');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('帳號或密碼錯誤');

  await page.getByPlaceholder('請輸入員工編號').fill('D1001');
  await page.getByPlaceholder('請輸入密碼').fill('wrong-password');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('帳號或密碼錯誤');
});

test('AC 1.1.3 Given 帳號或密碼空白 When 提交登入 Then 顯示必填提示且留在登入頁', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('請輸入帳號 / 密碼');

<<<<<<< HEAD
  await page.getByPlaceholder('請輸入員工編號').fill('D1001');
=======
  await page.getByPlaceholder('請輸入帳號').fill('D1001');
  await page.getByPlaceholder('請輸入密碼').fill('   ');
>>>>>>> be4b2107d07afe51f6dd9fb0dfe20539b97f6a60
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('請輸入帳號 / 密碼');
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
});

test('AC 1.2.1 Given 醫師已登入 When 選擇登出 Then 清除工作階段並回到登入頁', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('測試病患甲')).toBeVisible();

  await page.getByRole('button', { name: '登出' }).click();

  await expect(page.getByPlaceholder('請輸入帳號')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('fjcu-demo-session'))).toBeNull();
  await page.reload();
  await expect(page.getByPlaceholder('請輸入帳號')).toBeVisible();
});

test('AC 1.2.2 Given 工作階段損壞 When 開啟受保護頁面 Then 要求重新登入且不顯示候診資料', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fjcu-demo-session', '{invalid json');
  });
  await page.goto('/records');

  await expect(page.getByPlaceholder('請輸入帳號')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('fjcu-demo-session'))).toBeNull();
});

test('AC 1.1.1 Given 醫師帳號已停用 When 提交有效密碼 Then 拒絕登入並顯示停用提示', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fjcu-demo-staff', JSON.stringify([
      { id: 'D1001', name: '示範醫師', status: '停用' },
    ]));
  });
  await signIn(page);

  await expect(page.getByRole('alert')).toHaveText('此帳號已停用，請聯絡管理員');
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
});

test('AC 2.1.2 Given SpO2 為零 When 顯示生命徵象 Then 標示無效且不當成有效量測', async ({ page }) => {
  await page.route(apiUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([{ ...patients[0], spo2: 0 }]),
  }));
  await signIn(page);

  await expect(page.getByLabel(/SPO2: .*無有效數值，無法判斷/)).toBeVisible();
});

test('AC 2.1.2 Given SpO2 超出合理資料範圍 When 顯示生命徵象 Then 標示無效且不當成有效量測', async ({ page }) => {
  await page.route(apiUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([{ ...patients[0], spo2: 101 }]),
  }));
  await signIn(page);

  await expect(page.getByLabel(/SPO2: 101，無有效數值，無法判斷/)).toBeVisible();
});

test('AC 2.1.2 Given 心跳值缺漏 When 顯示生命徵象 Then 清楚標示無資料且頁面可正常呈現', async ({ page }) => {
  const patientWithMissingHeartRate = { ...patients[0] } as Record<string, unknown>;
  delete patientWithMissingHeartRate.hr;
  await page.route(apiUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([patientWithMissingHeartRate]),
  }));
  await signIn(page);

  await expect(page.getByLabel(/HR: --，無有效數值，無法判斷/)).toBeVisible();
  await expect(page.getByText('測試病患甲')).toBeVisible();
});

test('AC 2.2.1 Given 病患有有效惡化風險 When 清單載入 Then 顯示正確病患的三小時模型預測', async ({ page }) => {
  await signIn(page);

  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('3hr 惡化預測')).toHaveCount(2);
  await expect(page.getByText('82%', { exact: true })).toBeVisible();
  await expect(page.getByText('AI 預測')).toBeVisible();
});

test('AC 2.3.1 Given 病患有有效轉房預測 When 清單載入 Then 顯示模型預測類別及最高機率', async ({ page }) => {
  await signIn(page);

  await expect(page.getByText('急診留觀／出院 82%')).toBeVisible();
  await expect(page.getByText('一般病房 60%')).toBeVisible();
  await expect(page.getByText('AI 預測')).toBeVisible();
});

test('AC 2.2.2 Given 惡化風險缺漏 When 清單載入 Then 顯示不可用且保留病患其他資料', async ({ page }) => {
  const patientWithoutRisk = { ...patients[0] } as Record<string, unknown>;
  delete patientWithoutRisk.serious_risk_pct;
  await page.route(apiUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([patientWithoutRisk, patients[1]]),
  }));
  await signIn(page);

  await expect(page.getByText('無預測資料')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('測試病患乙')).toBeVisible();
  await expect(page.getByText('undefined%', { exact: true })).toHaveCount(0);
});

test('AC 2.2.2 Given 惡化風險格式無效 When 清單載入 Then 顯示不可用且不渲染錯誤機率', async ({ page }) => {
  const patientWithInvalidRisk = { ...patients[0], serious_risk_pct: 'invalid' };
  await page.route(apiUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([patientWithInvalidRisk]),
  }));
  await signIn(page);

  await expect(page.getByText('無預測資料')).toBeVisible();
  await expect(page.getByText('invalid%', { exact: true })).toHaveCount(0);
  await expect(page.getByText('測試病患甲')).toBeVisible();
});

test('AC 2.3.2 Given 轉房預測缺漏或格式無效 When 清單載入 Then 顯示不可用並保留病患資料', async ({ page }) => {
  const patientWithoutDisposition = { ...patients[0] } as Record<string, unknown>;
  delete patientWithoutDisposition.admit_distribution;
  const patientWithInvalidDisposition = { ...patients[1], admit_distribution: '{invalid' };
  await page.route(apiUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([patientWithoutDisposition, patientWithInvalidDisposition]),
  }));
  await signIn(page);

  await expect(page.getByText('未提供')).toBeVisible();
  await expect(page.getByText('資料格式錯誤')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('測試病患乙')).toBeVisible();
});

test('AC 2.1.3 Given 預測 API 連線失敗 When 候診頁載入 Then 顯示可理解錯誤並標示示範資料', async ({ page }) => {
  await page.route(apiUrl, (route) => route.abort());
  await signIn(page);

  await expect(page.getByRole('status')).toContainText('目前使用去識別化示範資料');
  await expect(page.getByText('示範病患 A')).toBeVisible();
});
