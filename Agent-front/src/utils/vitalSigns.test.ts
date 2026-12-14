import { describe, expect, it } from 'vitest';
import { COLOR_GRAY, COLOR_GREEN, getVitalStatus } from './vitalSigns';

describe('生命徵象異常值', () => {
  it('[US2.1-2] SpO₂ 的有效範圍端點可判定為量測值', () => {
    expect(getVitalStatus('SpO2', 1).color).not.toBe(COLOR_GRAY);
    expect(getVitalStatus('SpO2', 100).color).toBe(COLOR_GREEN);
  });

  it.each([0, 101, undefined, null, Number.NaN, Number.POSITIVE_INFINITY])(
    '[US2.1-2] SpO₂ 缺漏或超出可量測範圍時標示無有效數值 (%s)',
    (value) => {
      expect(getVitalStatus('SpO2', value).color).toBe(COLOR_GRAY);
      expect(getVitalStatus('SpO2', value).detail).toContain('無有效數值');
    },
  );
});
