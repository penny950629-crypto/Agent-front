import { expect, test } from '@playwright/test';
import { installVisitMock, signIn, supabaseVisitsUrl, validVisits } from './support';

test.beforeEach(async ({ page }) => {
  await installVisitMock(page);
});

test('AC 2.2.1 Given 病患有有效惡化風險 When 清單載入 Then 顯示正確病患的三小時模型預測', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('3hr 模型惡化預測')).toHaveCount(2);
  await expect(page.getByText('82%', { exact: true })).toBeVisible();
  await expect(page.getByText('60%', { exact: true })).toBeVisible();
  await expect(page.getByText('AI 預測')).toBeVisible();
});

test('AC 2.2.1 Given 有效風險為 0% 與 100% When 清單載入 Then 顯示準確的邊界機率', async ({ page }) => {
  const zeroRisk = structuredClone(validVisits[0]);
  zeroRisk.predictions[0].serious_risk_pct = 0;
  const fullRisk = structuredClone(validVisits[1]);
  fullRisk.predictions[0].serious_risk_pct = 100;
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([zeroRisk, fullRisk]),
  }));
  await signIn(page);
  await expect(page.getByText('0%', { exact: true })).toBeVisible();
  await expect(page.getByText('100%', { exact: true })).toBeVisible();
});

test('AC 2.2.2 Given 風險缺漏、無效或超出範圍 When 清單載入 Then 顯示不可用且保留病患資訊', async ({ page }) => {
  const missing = structuredClone(validVisits[0]);
  delete missing.predictions[0].serious_risk_pct;
  const invalid = structuredClone(validVisits[1]);
  invalid.predictions[0].serious_risk_pct = 'invalid';
  const tooHigh = structuredClone(validVisits[0]);
  tooHigh.visit_id = 9103;
  tooHigh.patient_id = 3;
  tooHigh.patients[0].patient_id = 3;
  tooHigh.predictions[0].serious_risk_pct = 101;
  const negative = structuredClone(validVisits[1]);
  negative.visit_id = 9104;
  negative.patient_id = 4;
  negative.patients[0].patient_id = 4;
  negative.predictions[0].serious_risk_pct = -1;
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([missing, invalid, tooHigh, negative]),
  }));
  await signIn(page);
  await expect(page.getByText('無預測資料')).toHaveCount(4);
  await expect(page.getByText('測試病患甲')).toHaveCount(2);
  await expect(page.getByText('測試病患乙')).toHaveCount(2);
  await expect(page.getByText('invalid%', { exact: true })).toHaveCount(0);
  await expect(page.getByText('101%', { exact: true })).toHaveCount(0);
});
