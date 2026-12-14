import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

let fetchPredictionPatients: typeof import('../src/services/predictionApi.ts')['fetchPredictionPatients'];

function createStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear() { values.clear(); },
    getItem(key) { return values.get(key) ?? null; },
    key(index) { return Array.from(values.keys())[index] ?? null; },
    removeItem(key) { values.delete(key); },
    setItem(key, value) { values.set(key, String(value)); },
  };
}

beforeAll(async () => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-anon-key');
  ({ fetchPredictionPatients } = await import('../src/services/predictionApi.ts'));
});

beforeEach(() => {
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: createStorage(),
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  Reflect.deleteProperty(globalThis, 'sessionStorage');
});

describe('US 2.1/2.2 Supabase 候診資料映射', () => {
  test('AC 2.1.1 Given ed_visits 關聯資料 When fetchPredictionPatients Then 依正確病患映射生命徵象與預測', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{
        visit_id: 9101,
        patient_id: 1,
        triage_degree: 2,
        complaint: '胸悶',
        arrival_time: '2026-12-14T08:12:00',
        patients: [{ patient_id: 1, patient_name: '測試病患甲', gender: '女', age: 64 }],
        vitals: [{ t: 37.2, hr: 118, rr: 26, sbp: 92, dbp: 61, spo2: 91, measured_at: '2026-12-14T08:12:00' }],
        predictions: [{ prediction_id: 9101, serious_risk_pct: 82, admit_distribution: '{"Ward":"60%"}', created_at: '2026-12-14T08:12:00' }],
      }],
    }));

    const result = await fetchPredictionPatients();

    expect(result.isDemoData).toBe(false);
    expect(result.patients).toHaveLength(1);
    expect(result.patients[0]).toMatchObject({
      patient_name: '測試病患甲',
      triage_degree: 2,
      medicalRecordNo: '00000001',
      vitals: { t: 37.2, hr: 118, rr: 26, sbp: 92, dbp: 61, spo2: 91 },
      serious_risk_pct: 82,
      admit_distribution: '{"Ward":"60%"}',
    });
  });

  test('AC 2.1.2 Given 生命徵象含零或超出範圍 When 映射資料 Then 不保留為有效量測值', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{
        visit_id: 9101,
        patient_id: 1,
        triage_degree: 2,
        patients: [{ patient_id: 1, patient_name: '測試病患甲' }],
        vitals: [{ t: 37.2, hr: 0, rr: 999, sbp: null, dbp: '', spo2: 101 }],
        predictions: [],
      }],
    }));

    const result = await fetchPredictionPatients();
    expect(result.patients[0].vitals).toEqual({
      t: 37.2,
      hr: undefined,
      rr: undefined,
      sbp: undefined,
      dbp: undefined,
      spo2: undefined,
    });
  });

  test('AC 2.2.2 Given 風險缺漏、空字串、非數值或超出範圍 When 映射資料 Then 嚴格使用無預測資料狀態', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          visit_id: 9101,
          patient_id: 1,
          patients: [{ patient_id: 1, patient_name: '甲' }],
          vitals: [],
          predictions: [{ serious_risk_pct: '' }],
        },
        {
          visit_id: 9102,
          patient_id: 2,
          patients: [{ patient_id: 2, patient_name: '乙' }],
          vitals: [],
          predictions: [{ serious_risk_pct: 'not-a-number' }],
        },
        {
          visit_id: 9103,
          patient_id: 3,
          patients: [{ patient_id: 3, patient_name: '丙' }],
          vitals: [],
          predictions: [{ serious_risk_pct: 101 }],
        },
        {
          visit_id: 9104,
          patient_id: 4,
          patients: [{ patient_id: 4, patient_name: '丁' }],
          vitals: [],
          predictions: [{ serious_risk_pct: -1 }],
        },
        {
          visit_id: 9105,
          patient_id: 5,
          patients: [{ patient_id: 5, patient_name: '戊' }],
          vitals: [],
          predictions: [],
        },
      ],
    }));

    const result = await fetchPredictionPatients();
    expect(result.patients.map((patient) => patient.serious_risk_pct)).toEqual([
      null, null, null, null, null,
    ]);
  });

  test('AC 2.2.1 Given 惡化風險為有效邊界 When 映射資料 Then 保留 0 與 100 百分比', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [0, 100].map((risk, index) => ({
        visit_id: 9201 + index,
        patient_id: 20 + index,
        patients: [{ patient_id: 20 + index, patient_name: `邊界病患${index}` }],
        vitals: [],
        predictions: [{ serious_risk_pct: risk }],
      })),
    }));

    const result = await fetchPredictionPatients();
    expect(result.patients.map((patient) => patient.serious_risk_pct)).toEqual([0, 100]);
  });

  test('AC 2.1.3 Given Supabase 回應失敗且已有快取 When fetchPredictionPatients Then 保留快取並標示連線中斷', async () => {
    const cached = [{
      prediction_id: 9101,
      visit_id: 9101,
      patient_id: 1,
      medicalRecordNo: '00000001',
      patient_name: '測試病患甲',
      gender: '女',
      age: 64,
      triage_degree: 2,
      complaint: '胸悶',
      arrivalTime: '08:12',
      vitals: { t: 37.2 },
      serious_risk_pct: 82,
      admit_distribution: '{"Ward":"60%"}',
    }];
    sessionStorage.setItem('ed_dss_last_patients', JSON.stringify(cached));
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network unavailable')));

    const result = await fetchPredictionPatients();

    expect(result.isDemoData).toBe(true);
    expect(result.message).toContain('連線中斷');
    expect(result.patients[0].patient_name).toBe('測試病患甲');
  });

  test('AC 2.1.3 Given Supabase 失敗且沒有有效快取 When fetchPredictionPatients Then 顯示中斷狀態且不捏造病患資料', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network unavailable')));

    const result = await fetchPredictionPatients();

    expect(result.isDemoData).toBe(true);
    expect(result.message).toContain('連線中斷');
    expect(result.patients).toEqual([]);
  });

  test('AC 2.1.3 Given Supabase 失敗且快取損壞 When fetchPredictionPatients Then 不呈現損壞資料', async () => {
    sessionStorage.setItem('ed_dss_last_patients', '{invalid json');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network unavailable')));

    const result = await fetchPredictionPatients();

    expect(result.message).toContain('連線中斷');
    expect(result.patients).toEqual([]);
  });
});
