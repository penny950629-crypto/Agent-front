import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Login from './Login';

describe('登入表單', () => {
  it('[US1.1-3] 任一必填欄位空白時不送出登入', () => {
    const onLogin = vi.fn();
    render(<Login onLogin={onLogin} />);

    fireEvent.click(screen.getByRole('button', { name: '登入' }));

    expect(onLogin).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('[US1.1-2] 不存在的帳號顯示一般性錯誤且不透露欄位', () => {
    const onLogin = vi.fn();
    render(<Login onLogin={onLogin} />);
    fireEvent.change(screen.getByPlaceholderText('請輸入帳號'), {
      target: { value: 'unknown-employee' },
    });
    fireEvent.change(screen.getByPlaceholderText('請輸入密碼'), {
      target: { value: 'wrong-password' },
    });

    fireEvent.click(screen.getByRole('button', { name: '登入' }));

    expect(screen.getByRole('alert')).toHaveTextContent('帳號或密碼錯誤，或此帳號已停用。');
    expect(onLogin).not.toHaveBeenCalled();
  });

  it('[US1.1-1] 有效示範帳密登入後回傳正確身分', () => {
    const onLogin = vi.fn();
    render(<Login onLogin={onLogin} />);
    fireEvent.change(screen.getByPlaceholderText('請輸入帳號'), {
      target: { value: 'D1001' },
    });
    fireEvent.change(screen.getByPlaceholderText('請輸入密碼'), {
      target: { value: 'demo123' },
    });

    fireEvent.click(screen.getByRole('button', { name: '登入' }));

    expect(onLogin).toHaveBeenCalledWith(
      expect.objectContaining({ employeeId: 'D1001', role: 'doctor' }),
    );
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
