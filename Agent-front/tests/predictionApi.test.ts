import { describe, expect, it } from 'vitest';
import { getPredictedDisposition } from '../src/services/predictionApi.ts';

describe('US 2.3 預測轉房類型', () => {
  it('AC 2.3.1 Given 有效轉房預測 When 顯示預測 Then 呈現最高機率及預測類別', () => {
    expect(getPredictedDisposition({ ICU: '0.72', Ward: '0.21', Discharge: '0.07' })).toBe('加護病房 72%');
    expect(getPredictedDisposition('{"Ward":"60%","Discharged/Other":"40%"}')).toBe('一般病房 60%');
    expect(getPredictedDisposition('{Ward": "60%"       Discharged/Other: "40%"}"')).toBe('一般病房 60%');
  });

  it('AC 2.3.2 Given 預測缺漏或空字串 When 顯示預測 Then 不推定虛構類型', () => {
    expect(getPredictedDisposition(undefined)).toBe('預測不可用');
    expect(getPredictedDisposition(null)).toBe('預測不可用');
    expect(getPredictedDisposition('')).toBe('預測不可用');
  });

  it('AC 2.3.2 Given 預測格式無效或類別／機率無效 When 顯示預測 Then 顯示不可用狀態', () => {
    expect(getPredictedDisposition('{not a disposition')).toBe('預測不可用');
    expect(getPredictedDisposition({ ICU: 'not-a-number' })).toBe('預測不可用');
    expect(getPredictedDisposition({ Unknown: '80%' })).toBe('預測不可用');
    expect(getPredictedDisposition({ Ward: '101%' })).toBe('預測不可用');
    expect(getPredictedDisposition({ ICU: '-1%' })).toBe('預測不可用');
  });

  it('AC 2.3.1 Given 預測機率為零或百分比格式 When 格式化結果 Then 正確呈現邊界值', () => {
    expect(getPredictedDisposition({ Discharge: '0' })).toBe('出院 0%');
    expect(getPredictedDisposition({ 'Discharged/Other': '0%' })).toBe('急診留觀／出院 0%');
    expect(getPredictedDisposition({ Ward: '60%' })).toBe('一般病房 60%');
    expect(getPredictedDisposition({ ICU: '1' })).toBe('加護病房 100%');
  });
});
