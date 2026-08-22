import React from 'react';
import { Shield, RefreshCw, LogOut } from 'lucide-react';

export default function Header({ activeRole, onRoleChange }) {
  const handleRoleChange = (e) => {
    const newRole = e.target.value;
    localStorage.setItem('dayflow_active_role', newRole);
    onRoleChange(newRole);
  };

  return (
    <header className="glass-panel" style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px 28px',
      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
      marginBottom: '24px',
      borderTop: 'none'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          background: 'var(--primary-glow)',
          padding: '8px',
          borderRadius: '10px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid rgba(99, 102, 241, 0.2)'
        }}>
          <Shield size={20} color="var(--primary)" />
        </div>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
            Dayflow <span style={{ color: 'var(--primary)', fontWeight: 500 }}>Admin Hub</span>
          </h1>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Every workday, perfectly aligned.</span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Role Simulator Selector */}
        <div className="glass-panel" style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '6px 14px',
          borderRadius: 'var(--radius-sm)',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <RefreshCw size={12} className="animate-spin" /> Role Simulator:
          </span>
          <select 
            value={activeRole} 
            onChange={handleRoleChange}
            className="input-field"
            style={{ 
              padding: '4px 8px', 
              fontSize: '0.8rem', 
              fontWeight: 700, 
              color: activeRole === 'EMPLOYEE' ? 'var(--danger)' : 'var(--secondary)',
              background: 'rgba(0, 0, 0, 0.2)',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="ADMIN" style={{ background: 'var(--bg-secondary)', color: 'var(--secondary)' }}>ADMIN (Full Access)</option>
            <option value="HR" style={{ background: 'var(--bg-secondary)', color: 'var(--secondary)' }}>HR (Full Access)</option>
            <option value="EMPLOYEE" style={{ background: 'var(--bg-secondary)', color: 'var(--danger)' }}>EMPLOYEE (403 Test)</option>
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>
              {activeRole === 'ADMIN' ? 'Alice Johnson (Admin)' : activeRole === 'HR' ? 'Robert Davis (HR)' : 'Jane Smith (Employee)'}
            </p>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {activeRole === 'ADMIN' ? 'dept: Executive' : activeRole === 'HR' ? 'dept: HR Ops' : 'dept: Engineering'}
            </span>
          </div>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '8px', display: 'flex', alignItems: 'center' }}
            title="Sign Out placeholder"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
