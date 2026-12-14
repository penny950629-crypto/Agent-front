export interface VitalValues {
  t?: number;
  hr?: number;
  rr?: number;
  sbp?: number;
  dbp?: number;
  spo2?: number;
}

export interface PredictionPatient {
  prediction_id: number;
  visit_id: number;
  patient_id: number;
  medicalRecordNo: string;
  patient_name: string;
  gender: string;
  age: number;
  triage_degree: number;
  complaint: string;
  arrivalTime: string;
  area?: string;
  vitals: VitalValues;
  t?: number;
  hr?: number;
  rr?: number;
  sbp?: number;
  dbp?: number;
  spo2?: number;
  serious_risk_pct: number | null;
  admit_distribution: string | Record<string, string> | null;
}

export interface FetchPatientsResult {
  patients: PredictionPatient[];
  isDemoData: boolean;
  message: string;
}

interface SupabasePatientRow {
  patient_id?: number | string;
  patient_name?: string;
  gender?: string;
  age?: number | string;
}

interface SupabaseVitalRow {
  t?: number | string;
  hr?: number | string;
  rr?: number | string;
  sbp?: number | string;
  dbp?: number | string;
  spo2?: number | string;
  measured_at?: string;
}

interface SupabasePredictionRow {
  prediction_id?: number;
  serious_risk_pct?: number | string | null;
  admit_distribution?: string | Record<string, string> | null;
  created_at?: string;
}

interface SupabaseVisitRow {
  visit_id: number;
  patient_id: number;
  triage_degree?: number | string;
  complaint?: string;
  arrival_time?: string;
  patients?: SupabasePatientRow | SupabasePatientRow[];
  vitals?: SupabaseVitalRow | SupabaseVitalRow[];
  predictions?: SupabasePredictionRow | SupabasePredictionRow[];
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const CACHE_KEY = 'ed_dss_last_patients';

// 合理生理範圍檢查：超出範圍或 <= 0 視為無效值（符合 US 2.1 Scenario 2）
function sanitizeVital(value: unknown, min: number, max: number): number | undefined {
  if (value === null || value === undefined || value === '') return undefined;
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0 || num < min || num > max) return undefined;
  return num;
}

function formatArrivalTime(isoString?: string | null): string {
  if (!isoString) return '--:--';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString('zh-TW', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

// 解析 predictions.admit_distribution（相容標準 JSON 與資料庫中的類 JSON 字串）
export function getPredictedDisposition(
  raw: string | Record<string, string> | null | undefined
): string {
  if (!raw) return '預測不可用';

  const labelMap: Record<string, string> = {
    'Discharged/Other': '急診留觀／出院',
    Ward: '一般病房',
    ICU: '加護病房',
    Discharge: '出院',
  };

  const dist: Record<string, number> = {};

  if (typeof raw === 'object') {
    for (const [k, v] of Object.entries(raw)) {
      let pct = parseFloat(String(v).replace('%', ''));
      if (Number.isFinite(pct) && pct >= 0 && pct <= 1) pct *= 100;
      if (Number.isFinite(pct)) dist[k] = pct;
    }
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return '預測不可用';

    // 先嘗試標準 JSON.parse
    try {
      const parsed = JSON.parse(trimmed) as Record<string, string | number>;
      for (const [k, v] of Object.entries(parsed)) {
        let pct = parseFloat(String(v).replace('%', ''));
        if (Number.isFinite(pct) && pct >= 0 && pct <= 1) pct *= 100;
        if (Number.isFinite(pct)) dist[k] = pct;
      }
    } catch {
      // 針對如 {Discharged/Other": "80%" Ward: "20%"} 等非標準字串用正則擷取「類別: 百分比」
      const regex = /([A-Za-z/]+)"?\s*:\s*"?(\d+(?:\.\d+)?)%"?/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(trimmed)) !== null) {
        dist[match[1]] = parseFloat(match[2]);
      }
    }
  }

  const validCategories = new Set(Object.keys(labelMap));
  const entries = Object.entries(dist).filter(
    ([category, probability]) =>
      validCategories.has(category) && probability >= 0 && probability <= 100,
  );
  if (entries.length === 0) return '預測不可用';

  // 找出機率最高的去向類別
  entries.sort((a, b) => b[1] - a[1]);
  const [topKey, topPct] = entries[0];
  const displayName = labelMap[topKey] ?? topKey;
  return `${displayName} ${Number.isInteger(topPct) ? topPct : Number(topPct.toFixed(1))}%`;
}

export async function fetchPredictionPatients(): Promise<FetchPatientsResult> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return loadCachedPatients('缺少 Supabase 環境變數設定，無法載入候診名單');
  }

  try {
    // 透過 PostgREST 一次關聯查詢 ed_visits、patients、vitals、predictions
    const selectQuery = [
      'visit_id',
      'patient_id',
      'triage_degree',
      'complaint',
      'visit_status',
      'arrival_time',
      'patients(patient_id,patient_name,gender,age)',
      'vitals(vital_id,t,hr,rr,sbp,dbp,spo2,measured_at)',
      'predictions(prediction_id,serious_risk_pct,admit_distribution,created_at)',
    ].join(',');

    // 移除 visit_status=eq.waiting 過濾，完整取得 ed_visits 的所有候診病患資料
    const endpoint =
      `${SUPABASE_URL}/rest/v1/ed_visits` +
      `?select=${encodeURIComponent(selectQuery)}` +
      `&order=arrival_time.asc`;

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const rows = await response.json() as SupabaseVisitRow[];

    const mapped: PredictionPatient[] = rows.map((row) => {
      const patientInfo = Array.isArray(row.patients) ? row.patients[0] : row.patients;
      const vitalsList = Array.isArray(row.vitals) ? row.vitals : row.vitals ? [row.vitals] : [];
      const predsList = Array.isArray(row.predictions)
        ? row.predictions
        : row.predictions
        ? [row.predictions]
        : [];

      // 取最新一筆生命徵象與預測結果
      vitalsList.sort((a: SupabaseVitalRow, b: SupabaseVitalRow) =>
        String(b.measured_at || '').localeCompare(String(a.measured_at || ''))
      );
      predsList.sort((a: SupabasePredictionRow, b: SupabasePredictionRow) =>
        String(b.created_at || '').localeCompare(String(a.created_at || ''))
      );

      const latestVital = vitalsList[0] ?? {};
      const latestPred = predsList[0] ?? null;

      const t = sanitizeVital(latestVital.t, 30, 45);
      const hr = sanitizeVital(latestVital.hr, 20, 250);
      const rr = sanitizeVital(latestVital.rr, 4, 60);
      const sbp = sanitizeVital(latestVital.sbp, 40, 300);
      const dbp = sanitizeVital(latestVital.dbp, 20, 200);
      const spo2 = sanitizeVital(latestVital.spo2, 50, 100);

      const rawRisk = latestPred?.serious_risk_pct;
      const riskText = rawRisk === null || rawRisk === undefined ? '' : String(rawRisk).trim();
      const numericRisk = riskText === '' ? Number.NaN : Number(riskText);
      const parsedRisk =
        Number.isFinite(numericRisk) && numericRisk >= 0 && numericRisk <= 100
          ? numericRisk
          : null;

      return {
        prediction_id: latestPred?.prediction_id ?? row.visit_id,
        visit_id: row.visit_id,
        patient_id: row.patient_id,
        medicalRecordNo: String(row.patient_id).padStart(8, '0'),
        patient_name: patientInfo?.patient_name ?? '去識別化病患',
        gender: patientInfo?.gender ?? '--',
        age: Number(patientInfo?.age ?? 0),
        triage_degree: Number(row.triage_degree ?? 0),
        complaint: row.complaint || '無主訴紀錄',
        arrivalTime: formatArrivalTime(row.arrival_time),
        vitals: { t, hr, rr, sbp, dbp, spo2 },
        t,
        hr,
        rr,
        sbp,
        dbp,
        spo2,
        serious_risk_pct: parsedRisk,
        admit_distribution: latestPred?.admit_distribution ?? null,
      };
    });

    sessionStorage.setItem(CACHE_KEY, JSON.stringify(mapped));

    return {
      patients: mapped,
      isDemoData: false,
      message: '',
    };
  } catch {
    return loadCachedPatients('連線中斷，目前顯示最後一次成功載入的資料（可能非最新狀態），請稍後重新整理');
  }
}

function loadCachedPatients(fallbackMessage: string): FetchPatientsResult {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as PredictionPatient[];
      if (Array.isArray(cached) && cached.length > 0) {
        return { patients: cached, isDemoData: true, message: fallbackMessage };
      }
    }
  } catch {
    // ignore cache parse error
  }
  return { patients: [], isDemoData: true, message: fallbackMessage };
}