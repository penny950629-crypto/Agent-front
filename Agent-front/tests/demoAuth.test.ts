import assert from 'node:assert/strict';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { authenticateDemoUser } from '../src/services/demoAuth.ts';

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

test('AC 1.2：僅有效示範帳密可登入，失敗一律回傳一般認證錯誤', async () => {
  expect(await authenticateDemoUser('D1001', 'demo123')).toEqual({
    status: 'success',
    user: {
      employeeNo: 'D1001',
      name: '示範醫師',
      roleType: 'physician',
    },
  });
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
});
