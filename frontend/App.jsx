import React, { useState } from 'react';
import { AuthProvider, useAuth } from './shared/AuthContext.jsx';
import { Navbar } from './shared/Navbar.jsx';
import { SignIn } from './auth/SignIn.jsx';
import { SignUp } from './auth/SignUp.jsx';
import { ProtectedRoute } from './shared/ProtectedRoute.jsx';
import { apiRequest } from './shared/apiClient.js';
import './shared/theme.css';

function DashboardContent({ activeTab }) {
  const { user } = useAuth();
  const [testResult, setTestResult] = useState(null);
  const [testError, setTestError] = useState(null);

  const testEndpoint = async (path) => {
    setTestResult(null);
    setTestError(null);
    try {
      const data = await apiRequest(path);
      setTestResult(data);
    } catch (err) {
      setTestError({
        status: err.status || 500,
        message: err.message
      });
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '2rem auto', padding: '0 1rem', flex: 1 }}>
      {/* Welcome Banner */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              Welcome back, {user.email} 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Dayflow HRMS • Active Session Context: <strong>{user.role}</strong> (ID: {user.employeeId})
            </p>
          </div>
          <span className={`role-pill role-${user.role}`} style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
            {user.role} Privilege Level
          </span>
        </div>
      </div>

      {activeTab === 'employee' ? (
        <div>
          <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--accent-cyan)' }}>
            📍 Employee Portal View (Agent 2 Integration Slot)
          </h2>
          <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
              This section is reserved for <strong>Agent 2</strong> to mount Employee Profile & Attendance tracking features.
            </p>

            <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', marginTop: '1.5rem' }}>
              🧪 Agent 1 RBAC Acceptance Tester:
            </h3>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                className="btn-secondary"
                onClick={() => testEndpoint('/auth/protected-employee')}
              >
                Test Employee Endpoint (Require EMPLOYEE / HR / ADMIN)
              </button>
              <button
                className="btn-secondary"
                onClick={() => testEndpoint('/auth/protected-hr')}
              >
                Test HR Endpoint (Require HR / ADMIN)
              </button>
              <button
                className="btn-secondary"
                onClick={() => testEndpoint('/auth/protected-admin')}
              >
                Test Admin Endpoint (Require ADMIN)
              </button>
            </div>
          </div>
        </div>
      ) : (
        <ProtectedRoute allowedRoles={['HR', 'ADMIN']}>
          <div>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '1rem', color: 'var(--accent-amber)' }}>
              🛡️ HR / Admin Management View (Agent 3 Integration Slot)
            </h2>
            <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1rem' }}>
                This section is reserved for <strong>Agent 3</strong> to mount Leave Approvals and Payroll Management features.
              </p>

              <h3 style={{ fontSize: '1rem', marginBottom: '0.75rem', marginTop: '1.5rem' }}>
                🧪 Agent 1 Admin Privilege Tester:
              </h3>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button
                  className="btn-secondary"
                  onClick={() => testEndpoint('/auth/protected-hr')}
                >
                  Test HR Approval Route
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => testEndpoint('/auth/protected-admin')}
                >
                  Test System Admin Control Route
                </button>
              </div>
            </div>
          </div>
        </ProtectedRoute>
      )}

      {/* Endpoint Test Results Visualizer */}
      {testResult && (
        <div className="alert-success" style={{ padding: '1.25rem' }}>
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>✅ 200 OK — Access Granted</h4>
          <pre style={{ fontSize: '0.85rem', whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(testResult, null, 2)}
          </pre>
        </div>
      )}

      {testError && (
        <div className="alert-error" style={{ padding: '1.25rem' }}>
          <h4 style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
            ❌ {testError.status} {testError.status === 403 ? 'Forbidden' : 'Unauthorized'} — Access Denied
          </h4>
          <p>{testError.message}</p>
        </div>
      )}
    </div>
  );
}

function MainApp() {
  const { user, loading } = useAuth();
  const [authMode, setAuthMode] = useState('signin');
  const [activeTab, setActiveTab] = useState('employee');

  if (loading) {
    return (
      <div className="auth-container">
        <div className="glass-card auth-box" style={{ textAlign: 'center' }}>
          <p className="auth-subtitle">Initializing Dayflow HRMS...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      {!user ? (
        authMode === 'signin' ? (
          <SignIn onSwitchToSignUp={() => setAuthMode('signup')} />
        ) : (
          <SignUp onSwitchToSignIn={() => setAuthMode('signin')} />
        )
      ) : (
        <DashboardContent activeTab={activeTab} />
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
