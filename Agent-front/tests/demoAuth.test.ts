import assert from 'node:assert/strict';
<<<<<<< HEAD
import { afterEach, beforeEach, expect, test } from 'vitest';
import { authenticateDemoUser } from '../src/services/demoAuth.ts';
=======
import { afterEach, beforeEach, test } from 'node:test';
import {
  authenticateDemoUser,
  clearDemoSession,
  readDemoSession,
  saveDemoSession,
  type DemoUser,
} from '../src/services/demoAuth.ts';
>>>>>>> be4b2107d07afe51f6dd9fb0dfe20539b97f6a60

function createStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear() {
      values.clear();
    },
    getItem(key) {
      return values.get(key) ?? null;
    },
    key(index) {
      return Array.from(values.keys())[index] ?? null;
    },
    removeItem(key) {
      values.delete(key);
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
  };
}

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: createStorage(),
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: createStorage(),
  });
});

afterEach(() => {
  Reflect.deleteProperty(globalThis, 'localStorage');
  Reflect.deleteProperty(globalThis, 'sessionStorage');
});

<<<<<<< HEAD
test('AC 1.2：僅有效示範帳密可登入，失敗一律回傳一般認證錯誤', async () => {
  expect(await authenticateDemoUser('D1001', 'demo123')).toEqual({
=======
test('AC 1.1.1 Given 有效醫師帳密 When 登入並保存工作階段 Then 可讀回相同醫師身分', () => {
  const result = authenticateDemoUser('D1001', 'demo123');
  assert.deepEqual(result, {
>>>>>>> be4b2107d07afe51f6dd9fb0dfe20539b97f6a60
    status: 'success',
    user: {
      employeeNo: 'D1001',
      name: '示範醫師',
      roleType: 'physician',
    },
  });
<<<<<<< HEAD
  assert.equal((await authenticateDemoUser('admin', 'demo123')).status, 'success');
  assert.deepEqual(await authenticateDemoUser('D9999', 'demo123'), { status: 'invalid' });
  assert.deepEqual(await authenticateDemoUser('D1001', 'wrong-password'), { status: 'invalid' });
});

test('AC 1.3：帳號或密碼空白不得通過認證', async () => {
  assert.deepEqual(await authenticateDemoUser('', 'demo123'), { status: 'invalid' });
  assert.deepEqual(await authenticateDemoUser('D1001', ''), { status: 'invalid' });
  assert.deepEqual(await authenticateDemoUser('  ', 'demo123'), { status: 'invalid' });
});

test('AC 1.4：停用帳號僅在正確密碼時回報停用', async () => {
  localStorage.setItem('fjcu-demo-staff', JSON.stringify([
    { id: 'D1001', name: '示範醫師', status: '停用' },
  ]));

  assert.deepEqual(await authenticateDemoUser('D1001', 'wrong-password'), { status: 'invalid' });
  assert.deepEqual(await authenticateDemoUser('D1001', 'demo123'), { status: 'disabled' });
=======

  if (result.status !== 'success') assert.fail('有效示範醫師應可登入');
  saveDemoSession(result.user);
  assert.deepEqual(readDemoSession(), result.user);
});

test('AC 1.1.2 Given 不存在帳號或錯誤密碼 When 提交認證 Then 兩者皆拒絕且不揭露帳號是否存在', () => {
  assert.deepEqual(authenticateDemoUser('D9999', 'demo123'), { status: 'invalid' });
  assert.deepEqual(authenticateDemoUser('D1001', 'wrong-password'), { status: 'invalid' });
});

test('AC 1.1.3 Given 帳號或密碼為空白 When 提交認證 Then 不得登入', () => {
  assert.deepEqual(authenticateDemoUser('', 'demo123'), { status: 'invalid' });
  assert.deepEqual(authenticateDemoUser('D1001', ''), { status: 'invalid' });
  assert.deepEqual(authenticateDemoUser('   ', 'demo123'), { status: 'invalid' });
  assert.deepEqual(authenticateDemoUser('D1001', '   '), { status: 'invalid' });
});

test('AC 1.1.2 Given 示範員工資料格式損壞 When 查詢醫師帳號 Then 明確拋出資料格式錯誤', () => {
  localStorage.setItem('fjcu-demo-staff', JSON.stringify({ id: 'D1001' }));
  assert.throws(
    () => authenticateDemoUser('D1001', 'demo123'),
    /示範帳號資料格式錯誤/,
  );
});

test('AC 1.2.1 Given 已建立工作階段 When 醫師登出 Then 本機工作階段被清除', () => {
  const user: DemoUser = {
    username: 'D1001',
    employeeId: 'D1001',
    name: '楊子孟',
    role: 'doctor',
  };
  saveDemoSession(user);

  clearDemoSession();

  assert.equal(localStorage.getItem('fjcu-demo-session'), null);
  assert.equal(readDemoSession(), null);
});

test('AC 1.2.2 Given 工作階段損壞或醫師帳號已停用 When 讀取工作階段 Then 拒絕存取並清除工作階段', () => {
  const originalConsoleError = console.error;
  console.error = () => {};
  try {
    localStorage.setItem('fjcu-demo-session', '{invalid json');
    assert.equal(readDemoSession(), null);
    assert.equal(localStorage.getItem('fjcu-demo-session'), null);

    localStorage.setItem('fjcu-demo-staff', JSON.stringify([
      { id: 'D1001', name: '示範醫師', status: '停用' },
    ]));
    localStorage.setItem('fjcu-demo-session', JSON.stringify({
      username: 'D1001',
      employeeId: 'D1001',
      name: '示範醫師',
      role: 'doctor',
    }));
    assert.equal(readDemoSession(), null);
    assert.equal(localStorage.getItem('fjcu-demo-session'), null);
  } finally {
    console.error = originalConsoleError;
  }
>>>>>>> be4b2107d07afe51f6dd9fb0dfe20539b97f6a60
});
