import { describe, expect, it } from 'vitest';
import {
  enrichPatients,
  getNextSortConfig,
  getWaitingListViewModel,
  type SortConfig,
} from './waitingListViewModel';
import type { PredictionPatient } from '../services/predictionApi';

const makePatient = (
  patientId: number,
  triageLevel: number,
  arrivalTime: string,
  risk: number | null,
  area?: string,
): PredictionPatient => ({
  prediction_id: patientId,
  visit_id: patientId,
  patient_id: patientId,
  medicalRecordNo: String(patientId).padStart(8, '0'),
  patient_name: `模擬病患 ${patientId}`,
  gender: '女',
  age: 40,
  triage_degree: triageLevel,
  complaint: '模擬主訴',
  arrivalTime,
  area,
  vitals: {},
  serious_risk_pct: risk,
  admit_distribution: null,
});

describe('候診名單 view model', () => {
  it('AC 2.1.1 Given 候診資料欄位缺漏 When 正規化病患 Then 補上既有顯示文字與病歷號', () => {
    const patient = makePatient(12, 2, '', null);
    const [enriched] = enrichPatients([
      { ...patient, arrivalTime: '', medicalRecordNo: '', gender: '', complaint: '' },
    ]);

    expect(enriched).toMatchObject({
      arrivalTime: '--:--',
      medicalRecordNo: '00000012',
      gender: '--',
      age: 40,
      complaint: '無主訴紀錄',
      vitals: { t: undefined, hr: undefined, rr: undefined, sbp: undefined, dbp: undefined, spo2: undefined },
      serious_risk_pct: null,
    });
  });

  it('AC 2.1.1 Given 不同檢傷及值班區病患 When 建立清單 view model Then 計數依值班區且篩選只影響顯示列', () => {
    const patients = [
      makePatient(1, 2, '09:00', 10, 'A'),
      makePatient(2, 2, '10:00', 30, undefined),
      makePatient(3, 3, '08:00', 80, 'B'),
    ];
    const viewModel = getWaitingListViewModel(
      patients,
      'A',
      2,
      { key: 'time', direction: 'asc' },
    );

    expect(viewModel.counts).toEqual({ total: 2, 1: 0, 2: 2, 3: 0, 4: 0, 5: 0 });
    expect(viewModel.activePatients.map(({ patient_id }) => patient_id)).toEqual([1, 2]);
    expect(viewModel.displayedPatients.map(({ patient_id }) => patient_id)).toEqual([1, 2]);
  });

  it('AC 2.1.1 Given 到診時間與風險排序 When 依各排序顯示 Then 使用指定順序且缺漏風險置後', () => {
    const patients = [
      makePatient(1, 2, '10:00', null),
      makePatient(2, 3, '08:00', 20),
      makePatient(3, 4, '09:00', 80),
    ];

    const byTime = getWaitingListViewModel(patients, null, null, { key: 'time', direction: 'asc' });
    const byRisk = getWaitingListViewModel(patients, null, null, { key: 'risk', direction: 'desc' });
    const byRiskAscending = getWaitingListViewModel(patients, null, null, {
      key: 'risk',
      direction: 'asc',
    });

    expect(byTime.displayedPatients.map(({ patient_id }) => patient_id)).toEqual([2, 3, 1]);
    expect(byRisk.displayedPatients.map(({ patient_id }) => patient_id)).toEqual([3, 2, 1]);
    expect(byRiskAscending.displayedPatients.map(({ patient_id }) => patient_id)).toEqual([2, 3, 1]);
  });

  it('AC 2.1.1 Given 目前排序狀態 When 再次選取相同或不同排序 Then 切換方向或套用預設方向', () => {
    const current: SortConfig = { key: 'time', direction: 'desc' };

    expect(getNextSortConfig(current, 'time')).toEqual({ key: 'time', direction: 'asc' });
    expect(getNextSortConfig(current, 'risk')).toEqual({ key: 'risk', direction: 'desc' });
  });
});
