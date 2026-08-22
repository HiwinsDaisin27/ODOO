import React from 'react';
import { Shield, RefreshCw } from 'lucide-react';

export default function Header({ activeRole, onRoleChange }) {
  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    localStorage.setItem('dayflow_active_role', newRole);
    onRoleChange(newRole);
  };

  return (
    <header className="glass-panel" style={{
      display: 'flex',
      justify: 'space-between',
      alignItems: 'center',
      padding: '14px 24px',
      marginBottom: '20px',
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      boxShadow: 'var(--shadow-sm)'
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
            Dayflow <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Admin Hub</span>
          </h1>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Organization control panel & management.</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 12px',
          borderRadius: 'var(--radius-sm)',
          background: '#f8fafc',
          border: '1px solid #cbd5e1'
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <RefreshCw size={13} /> Role Simulator:
          </span>
          <select 
            value={activeRole} 
            onChange={handleRoleChange}
            style={{ 
              padding: '4px 8px', 
              fontSize: '0.8rem', 
              fontWeight: 700, 
              color: activeRole === 'EMPLOYEE' ? '#dc2626' : '#059669',
              background: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '4px',
              cursor: 'pointer',
              outline: 'none'
            }}
          >
            <option value="ADMIN">ADMIN</option>
            <option value="HR">HR</option>
            <option value="EMPLOYEE">EMPLOYEE</option>
          </select>
        </div>
      </div>
    </header>
  );
}
