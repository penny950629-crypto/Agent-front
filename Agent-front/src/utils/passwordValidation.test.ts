import { describe, expect, it } from 'vitest';
import { isValidPassword } from './passwordValidation';

describe('密碼規則', () => {
  it('[US1.4-2] 最短長度且包含大小寫字母與數字的密碼有效', () => {
    expect(isValidPassword('Abcdefg1')).toBe(true);
    expect(isValidPassword('Abcdefg12')).toBe(true);
  });

  it.each([
    '',
    'Abcdef1',
    'abcdefg1',
    'ABCDEFG1',
    'Abcdefgh',
  ])('[US1.4-2] 太短或缺少必要字元類型時拒絕密碼 (%s)', (password) => {
    expect(isValidPassword(password)).toBe(false);
  });
});
