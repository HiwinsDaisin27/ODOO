import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import AdminDashboard from '../admin/AdminDashboard';
import Dashboard from '../employee/dashboard/Dashboard';
import Profile from '../employee/profile/Profile';
import Attendance from '../employee/attendance/Attendance';
import Leave from '../employee/leave/Leave';
import Payroll from '../employee/payroll/Payroll';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<Navigate to="/employee/dashboard" />} />
          
          <Route path="/employee/dashboard" element={<Dashboard />} />
          <Route path="/employee/profile" element={<Profile />} />
          <Route path="/employee/attendance" element={<Attendance />} />
          <Route path="/employee/leave" element={<Leave />} />
          <Route path="/employee/payroll" element={<Payroll />} />
          
          {/* Agent 3 (Admin) Integration routes */}
          <Route path="/admin/*" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
