import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchPredictionPatients,
  getPredictedDisposition,
  type PredictionPatient,
} from '../services/predictionApi';
import WaitingList from './WaitingList';

vi.mock('../services/predictionApi', () => ({
  fetchPredictionPatients: vi.fn(),
  getPredictedDisposition: vi.fn(() => '預測不可用'),
}));

const makePatient = (
  patientId: number,
  triageLevel: number,
  risk: number | null,
): PredictionPatient => ({
  prediction_id: patientId,
  visit_id: patientId,
  patient_id: patientId,
  medicalRecordNo: String(patientId).padStart(8, '0'),
  patient_name: `示範病患 ${patientId}`,
  gender: '女',
  age: 40,
  triage_degree: triageLevel,
  complaint: '測試主訴',
  arrivalTime: '10:00',
  vitals: {},
  serious_risk_pct: risk,
  admit_distribution: null,
});

const loadPatients = (...patients: PredictionPatient[]) => {
  vi.mocked(fetchPredictionPatients).mockResolvedValue({
    patients,
    isDemoData: false,
    message: '',
  });
};

describe('候診清單風險機率', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getPredictedDisposition).mockReturnValue('預測不可用');
  });

  it('[US2.2-1] 顯示有效機率的零與百分之百邊界', async () => {
    loadPatients(makePatient(1, 2, 0), makePatient(2, 3, 100));
    render(<WaitingList />);

    expect(await screen.findByText('0%')).toBeInTheDocument();
    expect(screen.getByText('100%')).toBeInTheDocument();
    expect(screen.getAllByText('3hr 模型惡化預測')).toHaveLength(2);
  });

  it('[US2.2-2] 缺漏機率顯示無預測資料而非 0%', async () => {
    loadPatients(makePatient(1, 2, null));
    render(<WaitingList />);

    expect(await screen.findByText('無預測資料')).toBeInTheDocument();
    expect(screen.queryByText('0%')).not.toBeInTheDocument();
  });

  it('[US2.1-1] 選擇檢傷級別只顯示符合條件的病患', async () => {
    loadPatients(makePatient(1, 2, 40), makePatient(2, 3, 20));
    render(<WaitingList />);

    expect(await screen.findByText('示範病患 1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '二級 1 人' }));

    expect(screen.getByText('示範病患 1')).toBeInTheDocument();
    expect(screen.queryByText('示範病患 2')).not.toBeInTheDocument();
  });
});
