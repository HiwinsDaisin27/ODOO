import React, { useState } from 'react';
import { AuthProvider, useAuth } from './shared/AuthContext.jsx';
import { Navbar } from './shared/Navbar.jsx';
import { SignIn } from './auth/SignIn.jsx';
import { SignUp } from './auth/SignUp.jsx';
import { ProtectedRoute } from './shared/ProtectedRoute.jsx';
import { apiRequest } from './shared/apiClient.js';
import AdminDashboard from './admin/AdminDashboard.jsx';
import EmployeePortal from './employee/EmployeePortal.jsx';
import './shared/theme.css';

function DashboardContent({ activeTab }) {
  const { user } = useAuth();

  return (
    <div style={{ maxWidth: '1200px', margin: '1.5rem auto', padding: '0 1rem', flex: 1, width: '100%' }}>
      {/* Welcome Banner */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '0.25rem' }}>
              Welcome back, {user.name || user.email} 👋
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Dayflow HRMS • Active Session Context: <strong>{user.role}</strong> (ID: {user.employeeId})
            </p>
          </div>
          <span className={`role-pill role-${user.role}`} style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
            {user.role} Privilege Level
          </span>
        </div>
      </div>

      {activeTab === 'employee' ? (
        <EmployeePortal />
      ) : (
        <ProtectedRoute allowedRoles={['HR', 'ADMIN']}>
          <AdminDashboard />
        </ProtectedRoute>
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
