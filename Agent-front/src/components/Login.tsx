import React, { useState } from 'react';
import { Users } from 'lucide-react';
import { authenticateUser, type DemoUser } from '../services/demoAuth';

interface LoginProps {
  onLogin: (user: DemoUser) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('請輸入帳號 / 密碼');
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      const result = await authenticateUser(username, password);
      if (result.status === 'invalid') {
        setError('帳號或密碼錯誤');
        return;
      }
      if (result.status === 'disabled') {
        setError('此帳號已停用，請聯絡管理員');
        return;
      }
      if (result.status === 'error') {
        setError(result.message);
        return;
      }

      onLogin(result.user);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      width: '100vw',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F8FAFC'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '400px',
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '16px',
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.05)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <div style={{
          width: '64px',
          height: '64px',
          backgroundColor: '#3B82F6',
          borderRadius: '16px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <Users size={36} color="white" />
        </div>
        
        <h2 style={{ margin: '0 0 8px 0', color: '#1E293B' }}>急診臨床決策輔助系統</h2>
        <p style={{ margin: '0 0 32px 0', fontSize: '14px', color: '#64748B' }}>EMERGENCY CLINICAL DECISION SUPPORT</p>

        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#475569' }}>帳號 / 員工編號</label>
            <input 
              type="text" 
              value={username}
              disabled={isSubmitting}
              onChange={(e) => setUsername(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', outline: 'none' }}
              placeholder="請輸入員工編號"
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#475569' }}>密碼</label>
            <input 
              type="password" 
              value={password}
              disabled={isSubmitting}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #CBD5E1', boxSizing: 'border-box', outline: 'none' }}
              placeholder="請輸入密碼"
            />
          </div>
          <button 
            type="submit" 
            disabled={isSubmitting}
            style={{
              marginTop: '16px',
              width: '100%',
              padding: '14px',
              backgroundColor: isSubmitting ? '#93C5FD' : '#3B82F6',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 'bold',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            {isSubmitting ? '驗證中...' : '登入'}
          </button>
          {error && <p role="alert" style={{ margin: 0, color: '#DC2626', fontSize: '13px' }}>{error}</p>}
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#64748B', textAlign: 'center' }}>
            示範帳號：<code>D1001</code> / 密碼：<code>demo123</code>
          </p>
        </form>
      </div>
    </div>
  );
}