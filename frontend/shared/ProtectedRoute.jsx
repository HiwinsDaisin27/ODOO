import React from 'react';
import { useAuth } from './AuthContext.jsx';

export function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-container">
        <div className="glass-card auth-box" style={{ textAlign: 'center' }}>
          <p className="auth-subtitle">Authenticating session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="auth-container">
        <div className="glass-card auth-box" style={{ textAlign: 'center' }}>
          <h2 className="auth-title" style={{ color: 'var(--accent-rose)' }}>401 Unauthorized</h2>
          <p className="auth-subtitle" style={{ margin: '1rem 0' }}>
            Please sign in to access this Dayflow HRMS resource.
          </p>
        </div>
      </div>
    );
  }

  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  if (roles.length > 0 && !roles.includes(user.role) && user.role !== 'ADMIN') {
    return (
      <div className="auth-container">
        <div className="glass-card auth-box" style={{ textAlign: 'center' }}>
          <h2 className="auth-title" style={{ color: 'var(--accent-rose)' }}>403 Access Denied</h2>
          <p className="auth-subtitle" style={{ margin: '1rem 0' }}>
            Your role (<strong>{user.role}</strong>) does not have sufficient permissions to view this module.
          </p>
          <div className="alert-error" style={{ textAlign: 'left', marginTop: '1rem' }}>
            Required Role: {roles.join(' or ')}
          </div>
        </div>
      </div>
    );
  }

  return children;
}
