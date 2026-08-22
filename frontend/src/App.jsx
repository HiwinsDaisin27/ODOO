import React, { useState, useEffect } from 'react';
import Header from './shared/Header';
import Sidebar from './shared/Sidebar';
import ForbiddenView from './shared/ForbiddenView';
import AdminDashboard from './admin/dashboard/AdminDashboard';
import EmployeeManager from './admin/employees/EmployeeManager';
import OrgAttendance from './admin/attendance/OrgAttendance';
import LeaveApprovals from './admin/leave/LeaveApprovals';
import PayrollManager from './admin/payroll/PayrollManager';

export default function App() {
  // Sync selected simulator role with LocalStorage for quick testing reload
  const [activeRole, setActiveRole] = useState(() => {
    return localStorage.getItem('dayflow_active_role') || 'ADMIN';
  });

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [hasError, setHasError] = useState(null); // 'FORBIDDEN' or null

  // Reset tab errors immediately on role shift or tab click
  const handleRoleChange = (role) => {
    setActiveRole(role);
    setHasError(null);
  };

  useEffect(() => {
    setHasError(null);
  }, [currentTab, activeRole]);

  const handleTabError = (errType) => {
    if (errType === 'FORBIDDEN') {
      setHasError('FORBIDDEN');
    }
  };

  const renderActiveTab = () => {
    if (hasError === 'FORBIDDEN' || activeRole === 'EMPLOYEE') {
      return (
        <ForbiddenView 
          activeRole={activeRole} 
          onResetRole={(role) => handleRoleChange(role)} 
        />
      );
    }

    switch (currentTab) {
      case 'dashboard':
        return <AdminDashboard onError={handleTabError} />;
      case 'employees':
        return <EmployeeManager onError={handleTabError} />;
      case 'attendance':
        return <OrgAttendance onError={handleTabError} />;
      case 'leave':
        return <LeaveApprovals onError={handleTabError} />;
      case 'payroll':
        return <PayrollManager onError={handleTabError} />;
      default:
        return <AdminDashboard onError={handleTabError} />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', padding: '0 24px 24px 24px' }}>
      
      {/* Top Application Header */}
      <Header activeRole={activeRole} onRoleChange={handleRoleChange} />

      {/* Main Content Layout Grid */}
      <div style={{ display: 'flex', gap: '24px', flex: 1 }}>
        
        {/* Navigation Sidebar */}
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />

        {/* Tab Panel viewport */}
        <main style={{ flex: 1, minWidth: 0 }}>
          {renderActiveTab()}
        </main>

      </div>

    </div>
  );
}
