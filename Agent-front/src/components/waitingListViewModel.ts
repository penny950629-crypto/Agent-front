import type { PredictionPatient } from '../services/predictionApi';

export type SortConfig = {
  key: 'time' | 'risk';
  direction: 'asc' | 'desc';
};

export const TRIAGE_LEVELS = [1, 2, 3, 4, 5] as const;
export type TriageLevel = (typeof TRIAGE_LEVELS)[number];
export type TriageCounts = { total: number } & Record<TriageLevel, number>;

export interface WaitingListViewModel {
  activePatients: PredictionPatient[];
  displayedPatients: PredictionPatient[];
  counts: TriageCounts;
}

export function toValidNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
}

export function enrichPatients(data: PredictionPatient[]): PredictionPatient[] {
  return data.map((item, index) => {
    const t = toValidNumber(item.vitals?.t ?? item.t);
    const hr = toValidNumber(item.vitals?.hr ?? item.hr);
    const rr = toValidNumber(item.vitals?.rr ?? item.rr);
    const sbp = toValidNumber(item.vitals?.sbp ?? item.sbp);
    const dbp = toValidNumber(item.vitals?.dbp ?? item.dbp);
    const spo2 = toValidNumber(item.vitals?.spo2 ?? item.spo2);

    const rawRisk = item.serious_risk_pct;
    const parsedRisk =
      rawRisk !== null && rawRisk !== undefined && Number.isFinite(Number(rawRisk))
        ? Number(rawRisk)
        : null;

    return {
      ...item,
      arrivalTime: item.arrivalTime || '--:--',
      medicalRecordNo: item.medicalRecordNo || String(item.patient_id ?? index + 1).padStart(8, '0'),
      gender: item.gender || '--',
      age: item.age ?? 0,
      complaint: item.complaint || '無主訴紀錄',
      vitals: { t, hr, rr, sbp, dbp, spo2 },
      serious_risk_pct: parsedRisk,
    };
  });
}

export function comparePatients(a: PredictionPatient, b: PredictionPatient, sortConfig: SortConfig): number {
  if (sortConfig.key === 'time') {
    const timeA = a.arrivalTime || '';
    const timeB = b.arrivalTime || '';
    return sortConfig.direction === 'asc' ? timeA.localeCompare(timeB) : timeB.localeCompare(timeA);
  }

  const hasA =
    a.serious_risk_pct !== null &&
    a.serious_risk_pct !== undefined &&
    Number.isFinite(a.serious_risk_pct);
  const hasB =
    b.serious_risk_pct !== null &&
    b.serious_risk_pct !== undefined &&
    Number.isFinite(b.serious_risk_pct);
  if (!hasA && !hasB) return 0;
  if (!hasA) return 1;
  if (!hasB) return -1;

  return sortConfig.direction === 'asc'
    ? a.serious_risk_pct! - b.serious_risk_pct!
    : b.serious_risk_pct! - a.serious_risk_pct!;
}

export function getNextSortConfig(previous: SortConfig, key: SortConfig['key']): SortConfig {
  if (previous.key === key) {
    return { key, direction: previous.direction === 'asc' ? 'desc' : 'asc' };
  }
  return { key, direction: key === 'risk' ? 'desc' : 'asc' };
}

export function getWaitingListViewModel(
  patients: PredictionPatient[],
  selectedArea: string | null,
  selectedLevel: number | null,
  sortConfig: SortConfig,
): WaitingListViewModel {
  const activePatients = patients.filter((patient) => {
    const inSelectedArea = !selectedArea || !patient.area || patient.area === selectedArea;
    return inSelectedArea;
  });

  const counts: TriageCounts = { total: activePatients.length, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  activePatients.forEach((patient) => {
    if (patient.triage_degree >= 1 && patient.triage_degree <= 5) {
      counts[patient.triage_degree as TriageLevel]++;
    }
  });

  const displayedPatients = activePatients
    .filter((patient) => selectedLevel === null || patient.triage_degree === selectedLevel)
    .sort((a, b) => comparePatients(a, b, sortConfig));

  return { activePatients, displayedPatients, counts };
}
