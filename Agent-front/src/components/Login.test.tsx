import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authenticateUser, type DemoUser } from '../services/demoAuth';
import Login from './Login';

vi.mock('../services/demoAuth', () => ({
  authenticateUser: vi.fn(),
}));

describe('登入表單', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('[US1.1-3] 帳號或密碼空白時顯示必填提示且不呼叫認證', () => {
    const onLogin = vi.fn();
    render(<Login onLogin={onLogin} />);

    fireEvent.click(screen.getByRole('button', { name: '登入' }));

    expect(screen.getByRole('alert')).toHaveTextContent('請輸入帳號 / 密碼');
    expect(authenticateUser).not.toHaveBeenCalled();
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('[US1.1-2] 認證拒絕時顯示不揭露帳號狀態的一般訊息', async () => {
    const onLogin = vi.fn();
    vi.mocked(authenticateUser).mockResolvedValue({ status: 'invalid' });
    render(<Login onLogin={onLogin} />);
    fireEvent.change(screen.getByPlaceholderText('請輸入員工編號'), {
      target: { value: 'unknown-employee' },
    });
    fireEvent.change(screen.getByPlaceholderText('請輸入密碼'), {
      target: { value: 'incorrect' },
    });

    fireEvent.click(screen.getByRole('button', { name: '登入' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('帳號或密碼錯誤');
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('[US1.1-1] 有效認證回傳使用者身分並完成登入', async () => {
    const onLogin = vi.fn();
    const user: DemoUser = {
      userId: 7,
      employeeNo: 'D1001',
      name: '示範醫師',
      roleType: 'physician',
    };
    vi.mocked(authenticateUser).mockResolvedValue({ status: 'success', user });
    render(<Login onLogin={onLogin} />);
    fireEvent.change(screen.getByPlaceholderText('請輸入員工編號'), {
      target: { value: 'D1001' },
    });
    fireEvent.change(screen.getByPlaceholderText('請輸入密碼'), {
      target: { value: 'valid-password' },
    });

    fireEvent.click(screen.getByRole('button', { name: '登入' }));

    await waitFor(() => expect(onLogin).toHaveBeenCalledWith(user));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('[US1.1-2] 認證服務錯誤時顯示服務訊息且不登入', async () => {
    const onLogin = vi.fn();
    vi.mocked(authenticateUser).mockResolvedValue({
      status: 'error',
      message: '系統連線異常，請稍後再試',
    });
    render(<Login onLogin={onLogin} />);
    fireEvent.change(screen.getByPlaceholderText('請輸入員工編號'), {
      target: { value: 'D1001' },
    });
    fireEvent.change(screen.getByPlaceholderText('請輸入密碼'), {
      target: { value: 'valid-password' },
    });

    fireEvent.click(screen.getByRole('button', { name: '登入' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('系統連線異常');
    expect(onLogin).not.toHaveBeenCalled();
  });
});
