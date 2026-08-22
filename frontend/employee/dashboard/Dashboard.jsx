import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const [attendance, setAttendance] = useState(null);
  const [profile, setProfile] = useState(null);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token'); 
        const headers = { Authorization: `Bearer ${token}` };
        
        const profileRes = await axios.get('/api/v1/employee/profile', { headers });
        setProfile(profileRes.data.data || profileRes.data);

        const attendanceRes = await axios.get('/api/v1/employee/attendance/today', { headers });
        setAttendance(attendanceRes.data.data || attendanceRes.data);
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
      setMsg('Checked in successfully!');
    } catch (err) {
      setMsg('Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/v1/employee/attendance/check-out', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg('Checked out successfully!');
    } catch (err) {
      setMsg('Check-out failed');
    }
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Welcome, {profile ? profile.name : 'Employee'}</h1>
      </header>

      {msg && <div className="info-msg" style={{ padding: '8px', margin: '8px 0', background: '#e0e7ff' }}>{msg}</div>}

      <div className="dashboard-grid">
        <div className="card profile-card">
          <h2>Profile Summary</h2>
          {profile ? (
            <div>
              <p><strong>Role:</strong> {profile.job_title}</p>
              <p><strong>Department:</strong> {profile.department}</p>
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
            </div>
          ) : <p>Loading attendance...</p>}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
