import React from 'react';
import { ShieldAlert } from 'lucide-react';

export default function ForbiddenView({ activeRole }) {
  return (
    <div className="glass-panel animate-fade-in" style={{
      padding: '48px',
      textAlign: 'center',
      maxWidth: '600px',
      margin: '60px auto',
      border: '1px solid #fecdd3',
      background: '#ffffff'
    }}>
      <div style={{
        background: '#fef2f2',
        width: '64px',
        height: '64px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 24px auto',
        border: '1px solid #fecdd3'
      }}>
        <ShieldAlert size={36} color="#dc2626" />
      </div>

      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px', color: '#b91c1c' }}>
        403 Access Restricted
      </h2>
      
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '16px' }}>
        You are currently logged in with privilege level <strong style={{ color: 'var(--text-primary)' }}>{activeRole || 'EMPLOYEE'}</strong>. 
        Administrative and HR management controls require an HR or ADMIN account.
      </p>

      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        Please log in with an authorized HR or Admin account to access this module.
      </p>
    </div>
  );
}
