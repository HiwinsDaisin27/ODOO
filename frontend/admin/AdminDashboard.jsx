import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ForbiddenView from './components/ForbiddenView';
import AdminOverview from './components/AdminOverview';
import EmployeeManager from './components/EmployeeManager';
import OrgAttendance from './components/OrgAttendance';
import LeaveApprovals from './components/LeaveApprovals';
import PayrollManager from './components/PayrollManager';
import { useAuth } from '../shared/AuthContext.jsx';

export default function AdminDashboard() {
  const { user } = useAuth();
  const userRole = (user?.role || 'ADMIN').toUpperCase();
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [hasError, setHasError] = useState(null);

  useEffect(() => {
    setHasError(null);
  }, [currentTab, userRole]);

  const handleTabError = (errType) => {
    if (errType === 'FORBIDDEN') {
      setHasError('FORBIDDEN');
    }
  };

  const renderActiveTab = () => {
    if (hasError === 'FORBIDDEN' || userRole === 'EMPLOYEE') {
      return <ForbiddenView activeRole={userRole} />;
    }

    switch (currentTab) {
      case 'dashboard':
        return <AdminOverview onError={handleTabError} userRole={userRole} />;
      case 'employees':
        return <EmployeeManager onError={handleTabError} userRole={userRole} />;
      case 'attendance':
        return <OrgAttendance onError={handleTabError} userRole={userRole} />;
      case 'leave':
        return <LeaveApprovals onError={handleTabError} userRole={userRole} />;
      case 'payroll':
        return <PayrollManager onError={handleTabError} userRole={userRole} />;
      default:
        return <AdminOverview onError={handleTabError} userRole={userRole} />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
      <Header />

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
