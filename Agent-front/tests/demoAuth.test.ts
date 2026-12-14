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

describe('登入與工作階段', () => {
  it('[US1.1-1] 有效示範醫師帳密回傳其使用者身分', async () => {
    await expect(authenticateDemoUser('D1001', 'demo123')).resolves.toEqual({
      status: 'success',
      user: {
        employeeNo: 'D1001',
        name: '示範醫師',
        roleType: 'physician',
      },
    });
  });

  it.each([
    ['', 'demo123'],
    ['D1001', ''],
    ['D9999', 'demo123'],
    ['D1001', 'wrong-password'],
  ])('[US1.1-2] 無效或空白帳密一律拒絕 (%s)', async (employeeNo, password) => {
    await expect(authenticateDemoUser(employeeNo, password)).resolves.toEqual({
      status: 'invalid',
    });
  });

  it('[US1.1-2] 停用員工帳號不得登入', async () => {
    localStorage.setItem(
      'fjcu-demo-staff',
      JSON.stringify([{ id: 'D1001', status: '停用' }]),
    );

    await expect(authenticateDemoUser('D1001', 'demo123')).resolves.toEqual({
      status: 'disabled',
    });
  });

  it('[US1.2-1] 登出清除工作階段及 token', async () => {
    const user: DemoUser = {
      employeeNo: 'D1001',
      name: '示範醫師',
      roleType: 'physician',
    };
    saveDemoSession(user);
    sessionStorage.setItem('ed_dss_token', 'session-token');

    await logoutFromBackend();

    expect(sessionStorage.getItem('ed_dss_session')).toBeNull();
    expect(sessionStorage.getItem('ed_dss_token')).toBeNull();
    expect(readDemoSession()).toBeNull();
  });

  it('[US1.2-2] 無效工作階段不可讀取', () => {
    sessionStorage.setItem('ed_dss_session', '{invalid json');

    expect(readDemoSession()).toBeNull();
    clearDemoSession();
  });
});
