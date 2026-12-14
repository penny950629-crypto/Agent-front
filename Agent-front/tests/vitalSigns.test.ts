import { describe, expect, it } from 'vitest';
import { COLOR_GRAY, COLOR_GREEN, getVitalStatus } from '../src/utils/vitalSigns.ts';

describe('US 2.1 生命徵象分析', () => {
  it('AC 2.1.2 Given 有效 SpO2 數值 When 判斷生命徵象 Then 回報可用正常狀態', () => {
    expect(getVitalStatus('SPO2', 98)).toEqual({
      color: COLOR_GREEN,
      detail: '落於正常範圍',
    });
  });

  it('AC 2.1.2 Given SpO2 缺漏或非有限數值 When 判斷生命徵象 Then 明確標示無有效數值', () => {
    const unavailable = { color: COLOR_GRAY, detail: '無有效數值，無法判斷' };
    expect(getVitalStatus('SPO2')).toEqual(unavailable);
    expect(getVitalStatus('SPO2', null)).toEqual(unavailable);
    expect(getVitalStatus('SPO2', Number.NaN)).toEqual(unavailable);
    expect(getVitalStatus('SPO2', Number.POSITIVE_INFINITY)).toEqual(unavailable);
  });

  it('AC 2.1.2 Given SpO2 為零或負值 When 判斷生命徵象 Then 不得視為有效量測值', () => {
    const unavailable = { color: COLOR_GRAY, detail: '無有效數值，無法判斷' };
    expect(getVitalStatus('SPO2', 0)).toEqual(unavailable);
    expect(getVitalStatus('SPO2', -1)).toEqual(unavailable);
  });

  it('AC 2.1.2 Given SpO2 超出合理資料範圍 When 判斷生命徵象 Then 不得視為有效量測值', () => {
    expect(getVitalStatus('SPO2', 101)).toEqual({
      color: COLOR_GRAY,
      detail: '無有效數值，無法判斷',
    });
  });
});
