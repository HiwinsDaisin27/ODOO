import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Dashboard from './dashboard/Dashboard';
import Profile from './profile/Profile';
import Attendance from './attendance/Attendance';
import Leave from './leave/Leave';
import Payroll from './payroll/Payroll';

const EmployeeDashboard = () => {
  return (
    <div className="employee-module-container">
      <Routes>
        <Route path="/" element={<Navigate to="dashboard" />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="leave" element={<Leave />} />
        <Route path="payroll" element={<Payroll />} />
      </Routes>
    </div>
  );
};

export default EmployeeDashboard;
