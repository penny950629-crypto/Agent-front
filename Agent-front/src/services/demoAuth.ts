export type DemoRole = 'doctor' | 'admin';

export interface DemoUser {
  username: string;
  employeeId: string;
  name: string;
  role: DemoRole;
}

export type DemoAuthResult =
  | { status: 'success'; user: DemoUser }
  | { status: 'invalid' }
  | { status: 'disabled' };

interface DemoStaffRecord {
  id: string;
  name: string;
  status: string;
}

const SESSION_KEY = 'fjcu-demo-session';
const STAFF_KEY = 'fjcu-demo-staff';
const PASSWORD_KEY_PREFIX = 'fjcu-demo-password-';
export const DEMO_PASSWORD = 'demo123';

function getPasswordKey(username: string): string {
  return `${PASSWORD_KEY_PREFIX}${username.toLowerCase()}`;
}

function getDemoStaff(): DemoStaffRecord[] {
  const storedStaff = localStorage.getItem(STAFF_KEY);
  if (!storedStaff) return [{ id: 'D1001', name: '楊子孟', status: '值班中' }];

  const parsed: unknown = JSON.parse(storedStaff);
  if (!Array.isArray(parsed)) throw new Error('示範帳號資料格式錯誤');
  return parsed as DemoStaffRecord[];
}

function isDemoStaffActive(employeeId: string): boolean {
  return getDemoStaff().some((member) => member.id === employeeId && member.status !== '停用');
}

export function readDemoSession(): DemoUser | null {
  const stored = localStorage.getItem(SESSION_KEY);
  if (!stored) return null;

  try {
    const parsed: unknown = JSON.parse(stored);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('username' in parsed) ||
      !('employeeId' in parsed) ||
      !('name' in parsed) ||
      !('role' in parsed) ||
      typeof parsed.username !== 'string' ||
      typeof parsed.employeeId !== 'string' ||
      typeof parsed.name !== 'string' ||
      (parsed.role !== 'doctor' && parsed.role !== 'admin')
    ) {
      throw new Error('示範登入狀態格式錯誤');
    }

    const user = parsed as DemoUser;
    if (user.role === 'doctor' && !isDemoStaffActive(user.employeeId)) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return user;
  } catch (error) {
    console.error('讀取登入狀態失敗:', error);
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function authenticateDemoUser(
  username: string,
  password: string,
): DemoAuthResult {
  const normalizedUsername = username.trim();
  if (!normalizedUsername || !password.trim()) return { status: 'invalid' };
  const expectedPassword = sessionStorage.getItem(getPasswordKey(normalizedUsername)) ?? DEMO_PASSWORD;

  if (normalizedUsername.toLowerCase() === 'admin') {
    if (password !== expectedPassword) return { status: 'invalid' };
    return {
      status: 'success',
      user: {
        username: normalizedUsername,
        employeeId: 'ADMIN',
        name: '系統管理員',
        role: 'admin',
      },
    };
  }

  const staff = getDemoStaff().find((member) => member.id === normalizedUsername);
  if (!staff || password !== expectedPassword) return { status: 'invalid' };
  if (staff.status === '停用') return { status: 'disabled' };

  return {
    status: 'success',
    user: {
      username: normalizedUsername,
      employeeId: normalizedUsername,
      name: staff.name ?? '楊子孟',
      role: 'doctor',
    },
  };
}

export function saveDemoSession(user: DemoUser): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearDemoSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export function changeDemoPassword(username: string, password: string): void {
  sessionStorage.setItem(getPasswordKey(username), password);
}

export function verifyDemoPassword(username: string, password: string): boolean {
  const storedPassword = sessionStorage.getItem(getPasswordKey(username));
  return password === (storedPassword ?? DEMO_PASSWORD);
}
