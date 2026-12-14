import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getPredictedDisposition } from '../src/services/predictionApi.ts';

test('AC 2.3.1 Given 有效轉房預測 When 顯示預測 Then 呈現最高機率且正確標示類別', () => {
  assert.equal(
    getPredictedDisposition({ ICU: '0.72', Ward: '0.21', Discharge: '0.07' }),
    '加護病房 72%',
  );
  assert.equal(
    getPredictedDisposition('{Ward": "60%"       Discharged/Other: "40%"}"'),
    '一般病房 60%',
  );
});

test('AC 2.3.2 Given 預測缺漏或格式無效 When 顯示預測 Then 顯示不可用狀態而不推定轉房類型', () => {
  assert.equal(getPredictedDisposition(undefined), '未提供');
  assert.equal(getPredictedDisposition(''), '未提供');
  assert.equal(getPredictedDisposition('{not a disposition'), '資料格式錯誤');
  assert.equal(getPredictedDisposition({ ICU: 'not-a-number' }), '未提供');
});

test('AC 2.3.1 Given 預測機率為零或百分比格式 When 格式化結果 Then 正確呈現邊界機率', () => {
  assert.equal(getPredictedDisposition({ Discharge: '0' }), '急診留觀／出院 0%');
  assert.equal(getPredictedDisposition({ Ward: '60%' }), '一般病房 60%');
});
