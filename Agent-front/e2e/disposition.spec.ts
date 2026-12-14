import { expect, test } from '@playwright/test';
import { installVisitMock, signIn, supabaseVisitsUrl, validVisits } from './support';

test.beforeEach(async ({ page }) => {
  await installVisitMock(page);
});

test('AC 2.3.1 Given 病患有有效轉房預測 When 清單載入 Then 顯示模型預測類別及最高機率', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('急診留觀／出院 82%')).toBeVisible();
  await expect(page.getByText('一般病房 60%')).toBeVisible();
  await expect(page.getByText('模型轉歸預測')).toHaveCount(2);
});

test('AC 2.3.1 Given 轉房預測為有效邊界值 When 清單載入 Then 正確顯示 0% 與 100%', async ({ page }) => {
  const zero = structuredClone(validVisits[0]);
  zero.predictions[0].admit_distribution = '{"Discharge":"0%"}';
  const full = structuredClone(validVisits[1]);
  full.predictions[0].admit_distribution = '{"ICU":"100%"}';
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([zero, full]),
  }));
  await signIn(page);
  await expect(page.getByText('出院 0%')).toBeVisible();
  await expect(page.getByText('加護病房 100%')).toBeVisible();
});

test('AC 2.3.2 Given 轉房預測缺漏、格式錯誤、未知類別或機率超界 When 清單載入 Then 顯示不可用且保留病患資料', async ({ page }) => {
  const missing = structuredClone(validVisits[0]);
  delete missing.predictions[0].admit_distribution;
  const malformed = structuredClone(validVisits[1]);
  malformed.predictions[0].admit_distribution = '{invalid';
  const unknown = structuredClone(validVisits[0]);
  unknown.visit_id = 9103;
  unknown.patient_id = 3;
  unknown.patients[0].patient_id = 3;
  unknown.predictions[0].admit_distribution = '{"Unknown":"80%"}';
  const outOfRange = structuredClone(validVisits[1]);
  outOfRange.visit_id = 9104;
  outOfRange.patient_id = 4;
  outOfRange.patients[0].patient_id = 4;
  outOfRange.predictions[0].admit_distribution = '{"Ward":"101%"}';
  await page.route(supabaseVisitsUrl, (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify([missing, malformed, unknown, outOfRange]),
  }));
  await signIn(page);
  await expect(page.getByText('預測不可用')).toHaveCount(4);
  await expect(page.getByText('測試病患甲')).toHaveCount(2);
  await expect(page.getByText('測試病患乙')).toHaveCount(2);
  await expect(page.getByText('Unknown 80%')).toHaveCount(0);
  await expect(page.getByText('一般病房 101%')).toHaveCount(0);
});
