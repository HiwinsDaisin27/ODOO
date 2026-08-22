import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const [attendance, setAttendance] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    // In a real integration, this would use the auth token from Agent 1
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token'); 
        const headers = { Authorization: `Bearer ${token}` };
        
        // Fetch profile
        const profileRes = await axios.get('/api/v1/employee/profile', { headers });
        setProfile(profileRes.data);

        // Fetch today's attendance
        const attendanceRes = await axios.get('/api/v1/employee/attendance/today', { headers });
        setAttendance(attendanceRes.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      }
    };

    fetchDashboardData();
  }, []);

  const handleCheckIn = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/v1/employee/attendance/check-in', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Successfully checked in!');
      window.location.reload();
    } catch (err) {
      alert('Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/v1/employee/attendance/check-out', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Successfully checked out!');
      window.location.reload();
    } catch (err) {
      alert('Check-out failed');
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Welcome, {profile ? profile.name : 'Employee'}</h1>
        <button onClick={() => {
          localStorage.removeItem('token');
          window.location.href = '/login';
        }} className="logout-btn">Logout</button>
      </header>

      <div className="dashboard-grid">
        <div className="card profile-card">
          <h2>Profile Summary</h2>
          {profile ? (
            <div>
              <p><strong>Role:</strong> {profile.job_title}</p>
              <p><strong>Department:</strong> {profile.department}</p>
              <Link to="/employee/profile" className="link-btn">View Full Profile</Link>
            </div>
          ) : <p>Loading profile...</p>}
        </div>

        <div className="card attendance-card">
          <h2>Today's Attendance</h2>
          {attendance ? (
            <div>
              <p>Status: <strong>{attendance.status}</strong></p>
              <div className="action-buttons">
                {!attendance.check_in && (
                  <button onClick={handleCheckIn} className="checkin-btn">Check In</button>
                )}
                {attendance.check_in && !attendance.check_out && (
                  <button onClick={handleCheckOut} className="checkout-btn">Check Out</button>
                )}
              </div>
              <Link to="/employee/attendance" className="link-btn">View History</Link>
            </div>
          ) : <p>Loading attendance...</p>}
        </div>

        <div className="card leave-card">
          <h2>Leave Requests</h2>
          <p>Manage your time off efficiently.</p>
          <Link to="/employee/leave" className="link-btn">Apply / View Leave</Link>
        </div>

        <div className="card payroll-card">
          <h2>Payroll & Salary</h2>
          <p>View your salary structure and history.</p>
          <Link to="/employee/payroll" className="link-btn">View Payroll</Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
