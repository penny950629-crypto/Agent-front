import { describe, expect, it } from 'vitest';
import { getPredictedDisposition } from '../src/services/predictionApi.ts';

describe('轉房預測格式化', () => {
  it('[US2.3-1] 有效預測顯示最高機率類別及比率', () => {
    expect(
      getPredictedDisposition({ ICU: '72%', Ward: '21%', Discharged: '7%' }),
    ).toBe('加護病房 (ICU) (72%)');
    expect(
      getPredictedDisposition('{Ward": "60%"       Discharged/Other: "40%"}"'),
    ).toBe('一般病房 (Ward) (60%)');
  });

  it('[US2.3-1] 標準 JSON 字串可解析', () => {
    expect(getPredictedDisposition('{"Ward":"60%","ICU":"40%"}')).toBe(
      '一般病房 (Ward) (60%)',
    );
  });

  it.each([undefined, null, '', '{not a disposition', { ICU: 'not-a-number' }])(
    '[US2.3-2] 缺漏或無有效類別時顯示預測不可用 (%s)',
    (value) => {
      expect(getPredictedDisposition(value)).toBe('預測不可用');
    },
  );

  it('[US2.3-1] 0% 與百分比字串保留其值', () => {
    expect(getPredictedDisposition({ 'Discharged/Other': '0%' })).toBe(
      '未住院 / 出院 (0%)',
    );
    expect(getPredictedDisposition({ Ward: '60%' })).toBe(
      '一般病房 (Ward) (60%)',
    );
  });
});
