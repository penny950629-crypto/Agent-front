import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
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

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('認證工作階段', () => {
  it('[US1.1-1] 儲存有效使用者工作階段後可讀回身分', () => {
    const user: DemoUser = {
      userId: 7,
      employeeNo: 'D1001',
      name: '示範醫師',
      roleType: 'physician',
    };

    saveDemoSession(user);

    expect(readDemoSession()).toEqual(user);
  });

  it('[US1.2-2] 工作階段 JSON 損壞時拒絕讀取', () => {
    sessionStorage.setItem('ed_dss_session', '{invalid json');

    expect(readDemoSession()).toBeNull();
  });

  it('[US1.2-1] 登出清除認證工作階段及 token', async () => {
    saveDemoSession({
      userId: 7,
      employeeNo: 'D1001',
      name: '示範醫師',
      roleType: 'physician',
    });
    sessionStorage.setItem('ed_dss_token', 'session-token');

    await logoutFromBackend();

    expect(sessionStorage.getItem('ed_dss_session')).toBeNull();
    expect(sessionStorage.getItem('ed_dss_token')).toBeNull();
    expect(readDemoSession()).toBeNull();
  });
});
