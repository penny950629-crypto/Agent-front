import { expect, test } from '@playwright/test';
import { installVisitMock, signIn, supabaseVisitsUrl, validVisits } from './support';

test.beforeEach(async ({ page }) => {
  await installVisitMock(page);
});

test('AC 2.1.1 Given 候診資料有效 When 載入及篩選清單 Then 顯示病患欄位並篩出指定檢傷級別', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('胸悶')).toBeVisible();
  await expect(page.getByText('級數 2')).toBeVisible();
  await expect(page.getByText('00000001')).toBeVisible();
  await expect(page.getByText('女, 64Y')).toBeVisible();
  await expect(page.getByLabel(/T: 37.2/)).toBeVisible();
  await expect(page.getByLabel(/HR: 118/)).toBeVisible();
  await expect(page.getByLabel(/RR: 26/)).toBeVisible();
  await expect(page.getByLabel(/SBP: 92/)).toBeVisible();
  await expect(page.getByLabel(/DBP: 61/)).toBeVisible();
  await expect(page.getByLabel(/SPO2: 91/)).toBeVisible();
  await page.getByRole('button', { name: '二級 1 人' }).click();
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await expect(page.getByText('測試病患乙')).toHaveCount(0);
});

test('AC 2.1.1 Given 候診服務回傳空清單 When 載入頁面 Then 顯示空狀態且不捏造病患', async ({ page }) => {
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([]),
  }));
  await signIn(page);
  await expect(page.getByText('無符合此條件的病患資料')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
});

test('AC 2.1.1 Given 關聯病患與生命徵象缺漏 When 載入候診清單 Then 明確標示缺漏且頁面可操作', async ({ page }) => {
  const visit = structuredClone(validVisits[0]);
  visit.patients = [];
  visit.vitals = [];
  visit.predictions = [];
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([visit]),
  }));
  await signIn(page);
  await expect(page.getByText('去識別化病患')).toBeVisible();
  await expect(page.getByLabel(/HR: --，無有效數值/)).toBeVisible();
  await expect(page.getByText('無預測資料')).toBeVisible();
  await page.getByRole('button', { name: '全部 1 人' }).click();
  await expect(page.getByText('去識別化病患')).toBeVisible();
});

test('AC 2.1.2 Given SpO2 為零 When 顯示生命徵象 Then 標示無效且不當成有效量測', async ({ page }) => {
  const visit = structuredClone(validVisits[0]);
  visit.vitals[0].spo2 = 0;
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([visit]),
  }));
  await signIn(page);
  await expect(page.getByLabel(/SPO2: --，無有效數值，無法判斷/)).toBeVisible();
});

test('AC 2.1.2 Given SpO2 超出合理範圍 When 顯示生命徵象 Then 標示無效且保留病患資訊', async ({ page }) => {
  const visit = structuredClone(validVisits[0]);
  visit.vitals[0].spo2 = 101;
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([visit]),
  }));
  await signIn(page);
  await expect(page.getByLabel(/SPO2: --，無有效數值，無法判斷/)).toBeVisible();
  await expect(page.getByText('測試病患甲')).toBeVisible();
});

test('AC 2.1.2 Given 心跳值缺漏 When 顯示生命徵象 Then 顯示無資料且頁面仍可操作', async ({ page }) => {
  const visit = structuredClone(validVisits[0]);
  delete visit.vitals[0].hr;
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([visit]),
  }));
  await signIn(page);
  await expect(page.getByLabel(/HR: --，無有效數值，無法判斷/)).toBeVisible();
  await expect(page.getByText('測試病患甲')).toBeVisible();
});

test('AC 2.1.3 Given 清單更新失敗但已有快取 When 重新載入 Then 標示中斷並保留最後成功資料', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await page.route(supabaseVisitsUrl, (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('status')).toContainText('連線中斷');
  await expect(page.getByText('測試病患甲')).toBeVisible();
});

test('AC 2.1.3 Given 清單連線失敗且無快取 When 重新載入 Then 顯示中斷狀態且不捏造病患', async ({ page }) => {
  await signIn(page);
  await page.evaluate(() => sessionStorage.removeItem('ed_dss_last_patients'));
  await page.route(supabaseVisitsUrl, (route) => route.abort());
  await page.reload();
  await expect(page.getByRole('status')).toContainText('連線中斷');
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
});
