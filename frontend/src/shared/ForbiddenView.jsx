import React from 'react';
import { ShieldAlert, RefreshCw } from 'lucide-react';

export default function ForbiddenView({ activeRole, onResetRole }) {
  return (
    <div className="glass-panel animate-fade-in" style={{
      padding: '48px',
      textAlign: 'center',
      maxWidth: '600px',
      margin: '80px auto',
      border: '1px solid rgba(239, 68, 68, 0.2)',
      boxShadow: '0 8px 32px 0 rgba(239, 68, 68, 0.1)'
    }}>
      <div style={{
        background: 'var(--danger-glow)',
        width: '64px',
        height: '64px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px auto',
        border: '1px solid rgba(239, 68, 68, 0.3)'
      }}>
        <ShieldAlert size={36} color="var(--danger)" />
      </div>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px', color: 'var(--danger)' }}>
        403 Forbidden Access
      </h2>
      
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '28px' }}>
        You are currently logged in with simulated role <strong style={{ color: 'var(--text-primary)' }}>EMPLOYEE</strong>. 
        Administrative and HR management controls are restricted. The API endpoint rejected the request with status code 403.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
        <button 
          onClick={() => onResetRole('ADMIN')}
          className="btn btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <RefreshCw size={16} />
          Switch back to ADMIN
        </button>
      </div>
    </div>
  );
}
