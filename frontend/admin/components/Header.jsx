import React from 'react';
import { Shield, UserCheck } from 'lucide-react';
import { useAuth } from '../../shared/AuthContext.jsx';

export default function Header() {
  const { user } = useAuth();
  const userRole = (user?.role || 'ADMIN').toUpperCase();

  return (
    <header className="glass-panel" style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '14px 24px',
      marginBottom: '20px',
      background: '#ffffff',
      border: '1px solid #cbd5e1',
      boxShadow: 'var(--shadow-card)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          background: '#e0e7ff',
          padding: '8px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Shield size={20} color="var(--primary)" />
        </div>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Dayflow <span style={{ color: 'var(--primary)', fontWeight: 600 }}>{userRole === 'ADMIN' ? 'Admin Hub' : 'HR Portal'}</span>
          </h1>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            {userRole === 'ADMIN' ? 'Full Organization Control & System Administration' : 'Employee Leave & Payroll Operations'}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          borderRadius: 'var(--radius-sm)',
          background: '#f8fafc',
          border: '1px solid #cbd5e1'
        }}>
          <UserCheck size={14} color="var(--primary)" />
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Session Role:
          </span>
          <span className={`role-pill role-${userRole}`}>
            {userRole}
          </span>
        </div>
      </div>
    </header>
  );
}
