import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/rest/v1/ed_visits**', (route) =>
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

async function signIn(page: Page, username = 'D1001') {
  await page.goto('/');
  await page.getByPlaceholder('請輸入員工編號').fill(username);
  await page.getByPlaceholder('請輸入密碼').fill('demo123');
  await page.getByRole('button', { name: '登入' }).click();
}

test('首頁保留候診清單功能並顯示正常的轉歸預測', async ({ page }) => {
  await signIn(page);

  await expect(page.getByRole('heading', { name: '急診臨床決策輔助系統' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '當前候診名單' })).toBeVisible();
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('急診留觀／出院 82%')).toBeVisible();
  await expect(page.getByRole('button', { name: '進入看診' })).toHaveCount(0);

  await page.getByRole('button', { name: '二級 1 人' }).click();
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('測試病患乙')).toHaveCount(0);
});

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

test('AC 1.3：帳號或密碼為空時提示且不登入', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('請輸入帳號 / 密碼');

  await page.getByPlaceholder('請輸入員工編號').fill('D1001');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('請輸入帳號 / 密碼');
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
});

test('AC 1.4：停用帳號以正確密碼登入時顯示停用提示', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fjcu-demo-staff', JSON.stringify([
      { id: 'D1001', name: '示範醫師', status: '停用' },
    ]));
  });
  await signIn(page);

  await expect(page.getByRole('alert')).toHaveText('此帳號已停用，請聯絡管理員');
});
