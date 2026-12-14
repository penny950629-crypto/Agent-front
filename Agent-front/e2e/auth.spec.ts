import { expect, test } from '@playwright/test';
import { installVisitMock, signIn } from './support';

test.beforeEach(async ({ page }) => {
  await installVisitMock(page);
});

test('AC 1.1.1 Given 醫師輸入有效員工帳密 When 提交登入 Then 顯示醫師身分及候診首頁', async ({ page }) => {
  await signIn(page);
  await expect(page.getByRole('heading', { name: '急診臨床決策輔助系統' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '當前候診名單' })).toBeVisible();
  await expect(page.getByText('登入：示範醫師')).toBeVisible();
});

test('AC 1.1.1 Given 有效員工帳密前後含空白 When 提交登入 Then 仍以正確醫師身分進入首頁', async ({ page }) => {
  await signIn(page, ' D1001 ', ' demo123 ');
  await expect(page.getByText('登入：示範醫師')).toBeVisible();
  await expect(page.getByRole('heading', { name: '當前候診名單' })).toBeVisible();
});

test('AC 1.1.2 Given 不存在帳號或錯誤密碼 When 登入失敗 Then 顯示相同一般錯誤', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('請輸入員工編號').fill('D9999');
  await page.locator('input[type="password"]').fill('demo123');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('帳號或密碼錯誤');

  await page.getByPlaceholder('請輸入員工編號').fill('D1001');
  await page.locator('input[type="password"]').fill('wrong-password');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('帳號或密碼錯誤');
});

test('AC 1.1.3 Given 帳號或密碼空白 When 提交登入 Then 顯示必填提示且留在登入頁', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('請輸入帳號 / 密碼');
  await page.getByPlaceholder('請輸入員工編號').fill('D1001');
  await page.locator('input[type="password"]').fill('   ');
  await page.getByRole('button', { name: '登入' }).click();
  await expect(page.getByRole('alert')).toHaveText('請輸入帳號 / 密碼');
  await expect(page.getByPlaceholder('請輸入員工編號')).toBeVisible();
});

test('AC 1.1.1 Given 醫師帳號停用 When 提交登入 Then 顯示停用提示且不顯示候診資料', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('fjcu-demo-staff', JSON.stringify([
      { id: 'D1001', name: '示範醫師', status: '停用' },
    ]));
  });
  await signIn(page);
  await expect(page.getByRole('alert')).toHaveText('此帳號已停用，請聯絡管理員');
  await expect(page.getByText('測試病患甲')).toHaveCount(0);
});
