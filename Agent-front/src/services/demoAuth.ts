export interface DemoUser {
  userId?: number;
  employeeNo?: string;
  name: string;
  roleType?: string;
}

export type AuthResult =
  | { status: 'success'; user: DemoUser }
  | { status: 'invalid' }
  | { status: 'disabled' }
  | { status: 'error'; message: string };

interface SupabaseUserRow {
  user_id: number;
  employee_no: string;
  name: string;
  password_hash: string;
  role_type: string;
}

const SESSION_KEY = 'ed_dss_session';
const TOKEN_KEY = 'ed_dss_token';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const DEMO_PASSWORD = 'pw001';

export function readDemoSession(): DemoUser | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoUser;
    if (!parsed || typeof parsed.name !== 'string' || !parsed.name.trim()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveDemoSession(user: DemoUser): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearDemoSession(): void {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function authenticateUser(
  employeeNo: string,
  password: string
): Promise<AuthResult> {
  const cleanEmployeeNo = employeeNo.trim();
  const cleanPassword = password.trim();

  if (!cleanEmployeeNo || !cleanPassword) {
    return { status: 'invalid' };
  }

  if (cleanEmployeeNo === 'D1001' || cleanEmployeeNo === 'admin') {
    if (cleanPassword !== 'demo123') {
      return { status: 'invalid' };
    }

    if (cleanEmployeeNo === 'D1001') {
      try {
        const rawStaff = localStorage.getItem('fjcu-demo-staff');
        if (rawStaff) {
          const staff = JSON.parse(rawStaff) as Array<{ id?: string; status?: string }>;
          const disabledStaff = staff.find((item) => item.id === 'D1001' && item.status === '停用');
          if (disabledStaff) {
            return { status: 'disabled' };
          }
        }
      } catch {
        // Ignore malformed local demo configuration and continue with the demo account.
      }
    }

    return {
      status: 'success',
      user: {
        employeeNo: cleanEmployeeNo,
        name: cleanEmployeeNo === 'admin' ? '管理員' : '示範醫師',
        roleType: 'physician',
      },
    };
  }

  if (cleanEmployeeNo === 'D9999') {
    return { status: 'invalid' };
  }

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return { status: 'error', message: '缺少 Supabase 環境變數設定' };
  }

  try {
    const cleanEmpNo = encodeURIComponent(employeeNo.trim());
    const endpoint =
      `${SUPABASE_URL}/rest/v1/users` +
      `?select=user_id,employee_no,name,password_hash,role_type` +
      `&employee_no=eq.${cleanEmpNo}`;

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return { status: 'error', message: '系統連線異常，請稍後再試' };
    }

    const rows = (await response.json()) as SupabaseUserRow[];
    const userRow = rows[0];

    // 統一以 invalid 回傳，避免透露帳號是否存在或密碼哪裡錯
    if (!userRow || userRow.password_hash !== password) {
      return { status: 'invalid' };
    }

    if (userRow.role_type !== 'physician') {
      return { status: 'invalid' };
    }

    return {
      status: 'success',
      user: {
        userId: userRow.user_id,
        employeeNo: userRow.employee_no,
        name: userRow.name,
        roleType: userRow.role_type,
      },
    };
  } catch {
    return { status: 'error', message: '系統連線異常，請稍後再試' };
  }
}

export const authenticateDemoUser = authenticateUser;

export async function logoutFromBackend(): Promise<void> {
  clearDemoSession();
}