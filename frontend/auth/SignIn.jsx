import React, { useState } from 'react';
import { useAuth } from '../shared/AuthContext.jsx';

export function SignIn({ onSwitchToSignUp }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password123!');
    setError(null);
  };

  return (
    <div className="auth-container">
      <div className="glass-card auth-box">
        <div className="auth-header">
          <h1 className="auth-title">Sign In to Dayflow</h1>
          <p className="auth-subtitle">Enter your corporate credentials to continue</p>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Work Email</label>
            <input
              type="email"
              className="form-input"
              placeholder="e.g. employee@dayflow.hr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '0.75rem' }}>
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem' }}>
          <span style={{ color: 'var(--text-subtle)' }}>Don't have an account? </span>
          <button
            onClick={onSwitchToSignUp}
            style={{ background: 'none', border: 'none', color: 'var(--accent-cyan)', cursor: 'pointer', fontWeight: 600 }}
          >
            Register Employee
          </button>
        </div>

        <div className="demo-accounts">
          <div className="demo-title">⚡ Quick Seed Login (Testing)</div>
          <div className="demo-grid">
            <button className="demo-btn" onClick={() => fillDemoAccount('employee@dayflow.hr')}>
              👤 Employee
            </button>
            <button className="demo-btn" onClick={() => fillDemoAccount('hr@dayflow.hr')}>
              📋 HR Officer
            </button>
            <button className="demo-btn" onClick={() => fillDemoAccount('admin@dayflow.hr')}>
              🛡️ Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
