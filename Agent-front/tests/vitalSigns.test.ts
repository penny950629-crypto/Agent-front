import { describe, expect, it } from 'vitest';
import { COLOR_GRAY, COLOR_GREEN, getVitalStatus } from '../src/utils/vitalSigns.ts';

describe('SpO2 生命徵象', () => {
  it('[US2.1-2] 有效 SpO2 數值回報對應狀態', () => {
    expect(getVitalStatus('SPO2', 98)).toEqual({
      color: COLOR_GREEN,
      detail: '落於正常範圍',
    });
  });

  it.each([undefined, null, Number.NaN, Number.POSITIVE_INFINITY])(
    '[US2.1-2] 缺漏或非有限 SpO2 標示無有效數值 (%s)',
    (value) => {
      expect(getVitalStatus('SPO2', value)).toEqual({
        color: COLOR_GRAY,
        detail: '無有效數值，無法判斷',
      });
    },
  );

  it.each([0, 101])('[US2.1-2] 超出 SpO2 資料範圍時不可當作有效值 (%s)', (value) => {
    expect(getVitalStatus('SPO2', value).color).toBe(COLOR_GRAY);
  });
});
