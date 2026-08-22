import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ForbiddenView from './components/ForbiddenView';
import AdminOverview from './components/AdminOverview';
import EmployeeManager from './components/EmployeeManager';
import OrgAttendance from './components/OrgAttendance';
import LeaveApprovals from './components/LeaveApprovals';
import PayrollManager from './components/PayrollManager';

/**
 * Top-level Agent 3 Admin Panel exported component.
 * Mounted by Agent 1 inside the primary HR/Admin Portal workspace.
 */
export default function AdminDashboard() {
  const [activeRole, setActiveRole] = useState(() => {
    return localStorage.getItem('dayflow_active_role') || 'ADMIN';
  });

  const [currentTab, setCurrentTab] = useState('dashboard');
  const [hasError, setHasError] = useState(null);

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
        return <AdminOverview onError={handleTabError} />;
      case 'employees':
        return <EmployeeManager onError={handleTabError} />;
      case 'attendance':
        return <OrgAttendance onError={handleTabError} />;
      case 'leave':
        return <LeaveApprovals onError={handleTabError} />;
      case 'payroll':
        return <PayrollManager onError={handleTabError} />;
      default:
        return <AdminOverview onError={handleTabError} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      {/* Simulation Header */}
      <Header activeRole={activeRole} onRoleChange={handleRoleChange} />

      {/* Main View Split */}
      <div style={{ display: 'flex', gap: '24px', width: '100%', alignItems: 'flex-start' }}>
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />
        
        <main style={{ flex: 1, minWidth: 0 }}>
          {renderActiveTab()}
        </main>
      </div>
    </div>
  );
}
export { AdminDashboard };
