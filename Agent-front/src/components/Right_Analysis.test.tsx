import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Patient } from './RightPanel';
import RightAnalysis from './Right_Analysis';

const renderRisk = (riskScore: Patient['risk_score']) => {
  const patient = {
    patient_id: 'patient-1',
    risk_score: riskScore,
  } as Patient;
  return render(<RightAnalysis patient={patient} riskColor="#EF4444" xaiData={[]} />);
};

describe('風險機率顯示', () => {
  it('[US2.2-1] 顯示有效機率的兩端邊界及 3 小時模型預測範圍', () => {
    const { rerender } = renderRisk(0);

    expect(screen.getByLabelText('惡化風險機率')).toHaveTextContent('0%');
    expect(screen.getByText('未來 3 小時惡化風險（模型預測）')).toBeInTheDocument();

    rerender(
      <RightAnalysis
        patient={{ patient_id: 'patient-1', risk_score: 100 } as Patient}
        riskColor="#EF4444"
        xaiData={[]}
      />,
    );
    expect(screen.getByLabelText('惡化風險機率')).toHaveTextContent('100%');
  });

  it.each([null, undefined, Number.NaN, -1, 101])(
    '[US2.2-2] 無有效模型機率時顯示不可用，而非預設百分比 (%s)',
    (riskScore) => {
      renderRisk(riskScore);

      expect(screen.getByLabelText('惡化風險機率')).toHaveTextContent('預測不可用');
      expect(screen.queryByText('0%')).not.toBeInTheDocument();
    },
  );
});
