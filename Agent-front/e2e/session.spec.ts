import { expect, test } from '@playwright/test';
import { installVisitMock, signIn } from './support';

test.beforeEach(async ({ page }) => {
  await installVisitMock(page);
});

test('AC 1.2.1 Given 醫師已登入 When 選擇登出 Then 清除工作階段並回到登入頁', async ({ page }) => {
  await signIn(page);
  await expect(page.getByText('測試病患甲')).toBeVisible();
  await page.getByRole('button', { name: '登出' }).click();
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
  await page.reload();
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
});

test('AC 1.2.2 Given 工作階段損壞 When 開啟受保護頁面 Then 要求重新登入且不顯示病患資料', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('ed_dss_session', '{invalid json');
  });
  await page.goto('/records');
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
});

test('AC 1.2.2 Given 工作階段缺少醫師身分 When 開啟受保護頁面 Then 要求重新登入且不顯示病患資料', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('ed_dss_session', JSON.stringify({ employeeNo: 'D1001' }));
  });
  await page.goto('/records');
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
});
