import React, { useState } from 'react';
import { apiRequest } from '../shared/apiClient.js';

export function EmailVerification({ token, onComplete }) {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState(null);

  const handleVerify = async () => {
    setStatus('loading');
    try {
      await apiRequest('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ token })
      });
      setStatus('success');
      setMessage('Your email has been verified successfully!');
      if (onComplete) onComplete();
    } catch (err) {
      setStatus('error');
      setMessage(err.message || 'Email verification failed');
    }
  };

  return (
    <div className="glass-card auth-box" style={{ margin: '2rem auto', textAlign: 'center' }}>
      <h2 className="auth-title">Email Verification</h2>
      <p className="auth-subtitle" style={{ marginBottom: '1.5rem' }}>
        Confirm your corporate email address to unlock full system capabilities.
      </p>

      {message && (
        <div className={status === 'success' ? 'alert-success' : 'alert-error'}>
          {message}
        </div>
      )}

      {status !== 'success' && (
        <button
          className="btn-primary"
          onClick={handleVerify}
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Verifying Token...' : 'Confirm Verification'}
        </button>
      )}
    </div>
  );
}
