import React from 'react';
import { useAuth } from './AuthContext.jsx';

export function Navbar({ activeTab, setActiveTab }) {
  const { user, logout } = useAuth();

  return (
    <nav className="df-navbar">
      <div className="df-logo">
        <div className="df-logo-badge">DF</div>
        <span>Dayflow HRMS</span>
      </div>

      {user && (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            className={`btn-secondary ${activeTab === 'employee' ? 'active' : ''}`}
            onClick={() => setActiveTab('employee')}
            style={activeTab === 'employee' ? { borderColor: 'var(--primary)', color: 'var(--primary)' } : {}}
          >
            Employee Portal
          </button>
          {(user.role === 'HR' || user.role === 'ADMIN') && (
            <button
              className={`btn-secondary ${activeTab === 'admin' ? 'active' : ''}`}
              onClick={() => setActiveTab('admin')}
              style={activeTab === 'admin' ? { borderColor: 'var(--accent-amber)', color: 'var(--accent-amber)' } : {}}
            >
              HR / Admin Portal
            </button>
          )}
        </div>
      )}

      {user ? (
        <div className="df-user-badge">
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{user.email}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-subtle)' }}>ID: {user.employeeId}</div>
          </div>
          <span className={`role-pill role-${user.role}`}>{user.role}</span>
          <button className="btn-secondary" onClick={logout}>Logout</button>
        </div>
      ) : (
        <div style={{ fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
          Dayflow Multi-Agent Architecture
        </div>
      )}
    </nav>
  );
}
