import React from 'react';
<<<<<<< HEAD
import AdminDashboard from '../admin/AdminDashboard';

export default function App() {
  return (
    <div style={{ minHeight: '100vh', padding: '24px' }}>
      <AdminDashboard />
    </div>
  );
}
=======
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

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
          
          {/* Agent 3 (Admin) and Agent 1 (Auth) routes would be added here in integration */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
>>>>>>> origin/feature/agent-2-employee-module
