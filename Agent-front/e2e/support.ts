import type { Page } from '@playwright/test';

export interface VisitMock {
  visit_id: number;
  patient_id: number;
  triage_degree: number;
  complaint: string;
  arrival_time: string;
  patients: Array<{ patient_id: number; patient_name: string; gender: string; age: number }>;
  vitals: Array<{
    t?: number;
    hr?: number;
    rr?: number;
    sbp?: number;
    dbp?: number;
    spo2?: number;
    measured_at?: string;
  }>;
  predictions: Array<{
    prediction_id?: number;
    serious_risk_pct?: number | string | null;
    admit_distribution?: string | Record<string, string> | null;
    created_at?: string;
  }>;
}

export const supabaseVisitsUrl = '**/rest/v1/ed_visits**';

export const validVisits: VisitMock[] = [
  {
    visit_id: 9101,
    patient_id: 1,
    triage_degree: 2,
    complaint: '胸悶',
    arrival_time: '2026-12-14T08:12:00',
    patients: [{ patient_id: 1, patient_name: '測試病患甲', gender: '女', age: 64 }],
    vitals: [{ t: 37.2, hr: 118, rr: 26, sbp: 92, dbp: 61, spo2: 91, measured_at: '2026-12-14T08:12:00' }],
    predictions: [{ prediction_id: 9101, serious_risk_pct: 82, admit_distribution: '{"Discharged/Other":"82%"}', created_at: '2026-12-14T08:12:00' }],
  },
  {
    visit_id: 9102,
    patient_id: 2,
    triage_degree: 3,
    complaint: '發燒',
    arrival_time: '2026-12-14T08:24:00',
    patients: [{ patient_id: 2, patient_name: '測試病患乙', gender: '男', age: 38 }],
    vitals: [{ t: 38.6, hr: 104, rr: 21, sbp: 118, dbp: 76, spo2: 95, measured_at: '2026-12-14T08:24:00' }],
    predictions: [{ prediction_id: 9102, serious_risk_pct: 60, admit_distribution: '{"Ward":"60%","Discharged/Other":"40%"}', created_at: '2026-12-14T08:24:00' }],
  },
];

export async function installVisitMock(page: Page, visits: VisitMock[] = validVisits): Promise<void> {
  await page.route(supabaseVisitsUrl, (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(visits),
    }),
  );
}

export async function signIn(page: Page, username = 'D1001', password = 'demo123'): Promise<void> {
  await page.goto('/');
  await page.getByPlaceholder('請輸入員工編號').fill(username);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole('button', { name: '登入' }).click();
}
