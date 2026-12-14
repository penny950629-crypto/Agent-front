import { beforeEach, describe, expect, it } from 'vitest';
import {
  authenticateDemoUser,
  clearDemoSession,
  logoutFromBackend,
  readDemoSession,
  saveDemoSession,
  type DemoUser,
} from '../src/services/demoAuth.ts';

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('US 1.1 醫師系統登入', () => {
  it('AC 1.1.1 Given 有效員工帳密 When 驗證並保存工作階段 Then 回傳正確醫師身分', async () => {
    await expect(authenticateDemoUser('D1001', 'demo123')).resolves.toEqual({
      status: 'success',
      user: { employeeNo: 'D1001', name: '示範醫師', roleType: 'physician' },
    });

    const result = await authenticateDemoUser('D1001', 'demo123');
    if (result.status !== 'success') throw new Error('有效示範醫師應可登入');
    saveDemoSession(result.user);
    expect(readDemoSession()).toEqual(result.user);
  });

  it('AC 1.1.2 Given 不存在帳號或錯誤密碼 When 提交認證 Then 兩者皆拒絕且不揭露差異', async () => {
    await expect(authenticateDemoUser('D9999', 'demo123')).resolves.toEqual({ status: 'invalid' });
    await expect(authenticateDemoUser('D1001', 'wrong-password')).resolves.toEqual({ status: 'invalid' });
  });

  it('AC 1.1.3 Given 帳號或密碼為空白 When 提交認證 Then 不得登入', async () => {
    await expect(authenticateDemoUser('', 'demo123')).resolves.toEqual({ status: 'invalid' });
    await expect(authenticateDemoUser('D1001', '')).resolves.toEqual({ status: 'invalid' });
    await expect(authenticateDemoUser('   ', 'demo123')).resolves.toEqual({ status: 'invalid' });
    await expect(authenticateDemoUser('D1001', '   ')).resolves.toEqual({ status: 'invalid' });
  });

  it('AC 1.1.1 Given 帳號已停用 When 提交正確密碼 Then 回報停用狀態', async () => {
    localStorage.setItem('fjcu-demo-staff', JSON.stringify([
      { id: 'D1001', name: '示範醫師', status: '停用' },
    ]));
    await expect(authenticateDemoUser('D1001', 'wrong-password')).resolves.toEqual({ status: 'invalid' });
    await expect(authenticateDemoUser('D1001', 'demo123')).resolves.toEqual({ status: 'disabled' });
  });

  it('AC 1.1.1 Given 有效帳密含前後空白 When 驗證 Then 正規化後可登入正確帳號', async () => {
    await expect(authenticateDemoUser(' D1001 ', ' demo123 ')).resolves.toMatchObject({
      status: 'success',
      user: { employeeNo: 'D1001', name: '示範醫師' },
    });
  });
});

describe('US 1.2 系統安全登出', () => {
  it('AC 1.2.1 Given 已建立工作階段 When 登出 Then 清除工作階段與 token', async () => {
    const user: DemoUser = { employeeNo: 'D1001', name: '示範醫師', roleType: 'physician' };
    saveDemoSession(user);
    sessionStorage.setItem('ed_dss_token', 'simulated-token');
    expect(readDemoSession()).toEqual(user);

    await logoutFromBackend();

    expect(sessionStorage.getItem('ed_dss_session')).toBeNull();
    expect(sessionStorage.getItem('ed_dss_token')).toBeNull();
    expect(readDemoSession()).toBeNull();
  });

  it('AC 1.2.1 Given 只剩殘留 token When 登出清理 Then 移除 token 且不建立工作階段', () => {
    sessionStorage.setItem('ed_dss_token', 'orphaned-simulated-token');
    clearDemoSession();

    expect(sessionStorage.getItem('ed_dss_token')).toBeNull();
    expect(sessionStorage.getItem('ed_dss_session')).toBeNull();
    expect(readDemoSession()).toBeNull();
  });

  it('AC 1.2.2 Given 工作階段損壞或缺少身分 When 讀取工作階段 Then 不恢復受保護身分', () => {
    sessionStorage.setItem('ed_dss_session', '{invalid json');
    expect(readDemoSession()).toBeNull();

    sessionStorage.setItem('ed_dss_session', JSON.stringify({ employeeNo: 'D1001' }));
    expect(readDemoSession()).toBeNull();

    sessionStorage.setItem('ed_dss_session', JSON.stringify({ name: '   ' }));
    expect(readDemoSession()).toBeNull();

    sessionStorage.setItem('ed_dss_session', JSON.stringify(null));
    expect(readDemoSession()).toBeNull();
  });
});
