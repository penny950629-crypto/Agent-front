import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COLOR_GRAY, COLOR_GREEN, getVitalStatus } from '../src/utils/vitalSigns.ts';

test('AC 2.1.2 Given 有效 SpO2 數值 When 判斷生命徵象 Then 回報可用狀態', () => {
  assert.deepEqual(getVitalStatus('SPO2', 98), {
    color: COLOR_GREEN,
    detail: '落於正常範圍',
  });
});

test('AC 2.1.2 Given SpO2 缺漏或非有限數值 When 判斷生命徵象 Then 明確標示無有效數值', () => {
  const unavailable = {
    color: COLOR_GRAY,
    detail: '無有效數值，無法判斷',
  };
  assert.deepEqual(getVitalStatus('SPO2'), unavailable);
  assert.deepEqual(getVitalStatus('SPO2', Number.NaN), unavailable);
  assert.deepEqual(getVitalStatus('SPO2', Number.POSITIVE_INFINITY), unavailable);
});

test('AC 2.1.2 Given SpO2 為零 When 判斷生命徵象 Then 不得視為有效量測值', () => {
  const unavailable = {
    color: COLOR_GRAY,
    detail: '無有效數值，無法判斷',
  };
  assert.deepEqual(getVitalStatus('SPO2', 0), unavailable);
});

test('AC 2.1.2 Given SpO2 超出合理資料範圍 When 判斷生命徵象 Then 不得視為有效量測值', () => {
  const unavailable = {
    color: COLOR_GRAY,
    detail: '無有效數值，無法判斷',
  };
  assert.deepEqual(getVitalStatus('SPO2', 101), unavailable);
});
