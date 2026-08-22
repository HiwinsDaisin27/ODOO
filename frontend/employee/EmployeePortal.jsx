import React, { useState, useEffect } from 'react';
import { useAuth } from '../shared/AuthContext.jsx';
import { apiRequest } from '../shared/apiClient.js';
import { 
  User, Clock, Calendar, DollarSign, LogIn, LogOut, Send, CheckCircle2, XCircle, AlertCircle, RefreshCw, Edit3, Save, X
} from 'lucide-react';

export default function EmployeePortal() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview'); // overview, profile, attendance, leave, payroll
  
  // Data states
  const [profile, setProfile] = useState(null);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [leaveHistory, setLeaveHistory] = useState([]);
  const [payrollData, setPayrollData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Message states
  const [attendanceMessage, setAttendanceMessage] = useState(null);

  // Forms states
  const [leaveForm, setLeaveForm] = useState({ type: 'PAID', start_date: '', end_date: '', remarks: '' });
  const [leaveSubmitting, setLeaveSubmitting] = useState(false);
  const [leaveMessage, setLeaveMessage] = useState(null);

  const [editProfile, setEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ phone: '', address: '' });
  const [profileMessage, setProfileMessage] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [profData, todayAtt, attHist, leaveHist, payData] = await Promise.allSettled([
        apiRequest('/employee/profile'),
        apiRequest('/employee/attendance/today'),
        apiRequest('/employee/attendance'),
        apiRequest('/employee/leave'),
        apiRequest('/employee/payroll')
      ]);

      if (profData.status === 'fulfilled') {
        setProfile(profData.value);
        setProfileForm({ phone: profData.value.phone || '', address: profData.value.address || '' });
      }
      if (todayAtt.status === 'fulfilled') setTodayAttendance(todayAtt.value);
      if (attHist.status === 'fulfilled') setAttendanceHistory(attHist.value);
      if (leaveHist.status === 'fulfilled') setLeaveHistory(leaveHist.value);
      if (payData.status === 'fulfilled') setPayrollData(payData.value);
    } catch (err) {
      console.error('Error loading employee portal data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCheckIn = async () => {
    setAttendanceMessage(null);
    try {
      await apiRequest('/employee/attendance/check-in', { method: 'POST' });
      setAttendanceMessage({ type: 'success', text: 'Checked in successfully!' });
      loadData();
    } catch (err) {
      setAttendanceMessage({ type: 'error', text: err.message || 'Check-in failed' });
    }
  };

  const handleCheckOut = async () => {
    setAttendanceMessage(null);
    try {
      await apiRequest('/employee/attendance/check-out', { method: 'POST' });
      setAttendanceMessage({ type: 'success', text: 'Checked out successfully!' });
      loadData();
    } catch (err) {
      setAttendanceMessage({ type: 'error', text: err.message || 'Check-out failed' });
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    setLeaveSubmitting(true);
    setLeaveMessage(null);
    try {
      await apiRequest('/employee/leave', {
        method: 'POST',
        body: JSON.stringify(leaveForm)
      });
      setLeaveMessage({ type: 'success', text: 'Leave application submitted successfully!' });
      setLeaveForm({ type: 'PAID', start_date: '', end_date: '', remarks: '' });
      loadData();
    } catch (err) {
      setLeaveMessage({ type: 'error', text: err.message || 'Failed to submit leave application' });
    } finally {
      setLeaveSubmitting(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setProfileMessage(null);
    try {
      await apiRequest('/employee/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm)
      });
      setProfileMessage({ type: 'success', text: 'Contact details updated successfully!' });
      setEditProfile(false);
      loadData();
    } catch (err) {
      setProfileMessage({ type: 'error', text: err.message || 'Failed to update profile' });
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
      {/* Sub Navigation Bar */}
      <div className="glass-panel" style={{ padding: '12px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', border: '1px solid #cbd5e1' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {[
            { id: 'overview', label: 'Overview', icon: Clock },
            { id: 'profile', label: 'My Profile', icon: User },
            { id: 'attendance', label: 'Attendance History', icon: Calendar },
            { id: 'leave', label: 'Leave Requests', icon: Send },
            { id: 'payroll', label: 'Payroll & Salary', icon: DollarSign }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  background: isActive ? 'var(--primary)' : '#ffffff',
                  color: isActive ? '#ffffff' : 'var(--text-secondary)',
                  border: isActive ? '1px solid var(--primary)' : '1px solid #cbd5e1',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  transition: 'all var(--transition-fast)'
                }}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <button 
          onClick={loadData}
          className="btn-secondary"
          style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', background: '#ffffff' }}>
          <RefreshCw size={24} className="animate-spin" style={{ marginBottom: '8px' }} />
          <p>Loading your portal information...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="admin-grid">
                {/* Attendance Quick Card */}
                <div className="glass-panel" style={{ padding: '20px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>TODAY'S ATTENDANCE</span>
                    <span className={`badge ${todayAttendance?.status === 'Present' ? 'badge-present' : 'badge-absent'}`}>
                      {todayAttendance?.status || 'Not Checked In'}
                    </span>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                      Check-in Time: <strong>{todayAttendance?.check_in || '--'}</strong>
                    </p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)', marginTop: '4px' }}>
                      Check-out Time: <strong>{todayAttendance?.check_out || '--'}</strong>
                    </p>
                  </div>

                  {attendanceMessage && (
                    <div className={attendanceMessage.type === 'success' ? 'alert-success' : 'alert-error'} style={{ marginBottom: '12px', padding: '6px 10px', fontSize: '0.8rem' }}>
                      {attendanceMessage.text}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {!todayAttendance?.check_in && (
                      <button onClick={handleCheckIn} className="btn-primary" style={{ flex: 1, padding: '8px' }}>
                        <LogIn size={15} /> Check In Now
                      </button>
                    )}
                    {todayAttendance?.check_in && !todayAttendance?.check_out && (
                      <button onClick={handleCheckOut} className="btn-secondary" style={{ flex: 1, padding: '8px', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                        <LogOut size={15} /> Check Out
                      </button>
                    )}
                    {todayAttendance?.check_in && todayAttendance?.check_out && (
                      <span style={{ fontSize: '0.8rem', color: 'var(--secondary)', fontWeight: 700 }}>
                        ✓ Workday Completed
                      </span>
                    )}
                  </div>
                </div>

                {/* Salary Summary Card */}
                <div className="glass-panel" style={{ padding: '20px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>MY NET SALARY</span>
                  <p style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)', marginTop: '8px', marginBottom: '4px' }}>
                    ${payrollData?.net_salary?.toLocaleString() || '0'} <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>/ mo</span>
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Base: ${payrollData?.base_salary?.toLocaleString() || '0'} | Allowances: +${payrollData?.allowances?.toLocaleString() || '0'}
                  </p>
                </div>

                {/* Leave Requests Summary Card */}
                <div className="glass-panel" style={{ padding: '20px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 700 }}>TOTAL LEAVE APPLICATIONS</span>
                  <p style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '8px', marginBottom: '4px' }}>
                    {leaveHistory.length}
                  </p>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Pending Approvals: <strong>{leaveHistory.filter(l => l.status === 'Pending').length}</strong>
                  </p>
                </div>
              </div>

              {/* Recent Leave Requests Preview */}
              <div className="glass-panel" style={{ padding: '20px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '14px' }}>Recent Leave Applications</h3>
                <div className="data-table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '20%' }}>Type</th>
                        <th style={{ width: '25%' }}>Dates</th>
                        <th style={{ width: '25%' }}>Reason</th>
                        <th style={{ width: '15%', textAlign: 'center' }}>Status</th>
                        <th style={{ width: '15%' }}>Admin Comment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaveHistory.slice(0, 3).map(l => (
                        <tr key={l.id}>
                          <td><strong>{l.type}</strong></td>
                          <td>{l.start_date} to {l.end_date}</td>
                          <td style={{ fontStyle: 'italic', fontSize: '0.8rem' }}>"{l.remarks}"</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`badge ${l.status === 'Approved' ? 'badge-present' : l.status === 'Rejected' ? 'badge-absent' : 'badge-halfday'}`}>
                              {l.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{l.adminComment || '--'}</td>
                        </tr>
                      ))}
                      {leaveHistory.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                            No leave applications submitted yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MY PROFILE */}
          {activeTab === 'profile' && (
            <div className="glass-panel" style={{ padding: '24px', maxWidth: '650px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Employee Profile</h3>
                {!editProfile && (
                  <button onClick={() => setEditProfile(true)} className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Edit3 size={14} /> Edit Contact Info
                  </button>
                )}
              </div>

              {profileMessage && (
                <div className={profileMessage.type === 'success' ? 'alert-success' : 'alert-error'}>
                  {profileMessage.text}
                </div>
              )}

              {!editProfile ? (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '0.9rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>FULL NAME</span>
                    <p style={{ fontWeight: 700, marginTop: '2px', color: 'var(--text-primary)' }}>{profile?.name || user?.email}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>EMPLOYEE ID</span>
                    <p style={{ fontWeight: 700, marginTop: '2px', color: 'var(--primary)' }}>{profile?.employeeId || user?.employeeId}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>EMAIL ADDRESS</span>
                    <p style={{ marginTop: '2px' }}>{profile?.email || user?.email}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>ROLE / PRIVILEGE</span>
                    <p style={{ marginTop: '2px', fontWeight: 700, color: 'var(--primary)' }}>{profile?.role || user?.role}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>DEPARTMENT</span>
                    <p style={{ marginTop: '2px' }}>{profile?.department || 'Engineering'}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>POSITION</span>
                    <p style={{ marginTop: '2px' }}>{profile?.job_title || 'Developer'}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>PHONE</span>
                    <p style={{ marginTop: '2px' }}>{profile?.phone || '--'}</p>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>ADDRESS</span>
                    <p style={{ marginTop: '2px' }}>{profile?.address || '--'}</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input 
                      type="text" 
                      className="input-field" 
                      value={profileForm.phone} 
                      onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })} 
                      placeholder="+1 555-0199"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Address</label>
                    <textarea 
                      className="input-field" 
                      value={profileForm.address} 
                      onChange={e => setProfileForm({ ...profileForm, address: e.target.value })} 
                      placeholder="Street address, City, State"
                      rows={3}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button type="submit" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Save size={15} /> Save Contact Details
                    </button>
                    <button type="button" onClick={() => setEditProfile(false)} className="btn-secondary">
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* TAB 3: ATTENDANCE HISTORY */}
          {activeTab === 'attendance' && (
            <div className="glass-panel" style={{ padding: '20px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>My Attendance Logs</h3>
                <div style={{ display: 'flex', gap: '10px' }}>
                  {!todayAttendance?.check_in && (
                    <button onClick={handleCheckIn} className="btn-primary" style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                      <LogIn size={14} /> Check In Today
                    </button>
                  )}
                  {todayAttendance?.check_in && !todayAttendance?.check_out && (
                    <button onClick={handleCheckOut} className="btn-secondary" style={{ padding: '6px 14px', fontSize: '0.8rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                      <LogOut size={14} /> Check Out Today
                    </button>
                  )}
                </div>
              </div>

              <div className="data-table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '20%' }}>Date</th>
                      <th style={{ width: '20%' }}>Check In Time</th>
                      <th style={{ width: '20%' }}>Check Out Time</th>
                      <th style={{ width: '15%', textAlign: 'center' }}>Status</th>
                      <th style={{ width: '25%' }}>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceHistory.map(att => (
                      <tr key={att.id}>
                        <td><strong>{att.date}</strong></td>
                        <td>{att.check_in}</td>
                        <td>{att.check_out}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className={`badge ${att.status === 'Present' ? 'badge-present' : 'badge-absent'}`}>
                            {att.status}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{att.remarks || '--'}</td>
                      </tr>
                    ))}
                    {attendanceHistory.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                          No attendance records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: LEAVE REQUESTS */}
          {activeTab === 'leave' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Leave Application Form */}
              <div className="glass-panel" style={{ padding: '24px', maxWidth: '650px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>Apply for Time Off</h3>
                
                {leaveMessage && (
                  <div className={leaveMessage.type === 'success' ? 'alert-success' : 'alert-error'}>
                    {leaveMessage.text}
                  </div>
                )}

                <form onSubmit={handleLeaveSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className="form-group">
                    <label className="form-label">Leave Type</label>
                    <select 
                      className="form-select"
                      value={leaveForm.type}
                      onChange={e => setLeaveForm({ ...leaveForm, type: e.target.value })}
                    >
                      <option value="PAID">Paid Leave</option>
                      <option value="SICK">Sick Leave</option>
                      <option value="UNPAID">Unpaid Leave</option>
                    </select>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="form-label">Start Date</label>
                      <input 
                        type="date" 
                        className="input-field" 
                        required
                        value={leaveForm.start_date}
                        onChange={e => setLeaveForm({ ...leaveForm, start_date: e.target.value })}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">End Date</label>
                      <input 
                        type="date" 
                        className="input-field" 
                        required
                        value={leaveForm.end_date}
                        onChange={e => setLeaveForm({ ...leaveForm, end_date: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Reason / Remarks</label>
                    <textarea 
                      className="input-field" 
                      rows={3} 
                      placeholder="Provide context for your leave request..."
                      required
                      value={leaveForm.remarks}
                      onChange={e => setLeaveForm({ ...leaveForm, remarks: e.target.value })}
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="btn-primary" 
                    disabled={leaveSubmitting} 
                    style={{ 
                      width: 'fit-content', 
                      minWidth: '200px', 
                      height: '44px', 
                      fontSize: '0.95rem', 
                      fontWeight: 700, 
                      display: 'inline-flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      gap: '8px',
                      marginTop: '6px'
                    }}
                  >
                    <Send size={17} /> Submit Application
                  </button>
                </form>
              </div>

              {/* Leave Application History */}
              <div className="glass-panel" style={{ padding: '20px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>My Leave Application Queue</h3>
                <div className="data-table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '20%' }}>Leave Type</th>
                        <th style={{ width: '25%' }}>Duration</th>
                        <th style={{ width: '25%' }}>Reason</th>
                        <th style={{ width: '15%', textAlign: 'center' }}>Status</th>
                        <th style={{ width: '15%' }}>Admin Comment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaveHistory.map(l => (
                        <tr key={l.id}>
                          <td><strong>{l.type}</strong></td>
                          <td>{l.start_date} to {l.end_date}</td>
                          <td style={{ fontStyle: 'italic', fontSize: '0.85rem' }}>"{l.remarks}"</td>
                          <td style={{ textAlign: 'center' }}>
                            <span className={`badge ${l.status === 'Approved' ? 'badge-present' : l.status === 'Rejected' ? 'badge-absent' : 'badge-halfday'}`}>
                              {l.status}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{l.adminComment || '--'}</td>
                        </tr>
                      ))}
                      {leaveHistory.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '20px' }}>
                            No leave applications submitted.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PAYROLL & SALARY */}
          {activeTab === 'payroll' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="glass-panel" style={{ padding: '24px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Salary Structure & Compensation</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>BASIC SALARY</span>
                    <p style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px', color: 'var(--text-primary)' }}>
                      ${payrollData?.base_salary?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div style={{ background: '#ecfdf5', padding: '16px', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                    <span style={{ fontSize: '0.75rem', color: '#047857', fontWeight: 700 }}>ALLOWANCES</span>
                    <p style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px', color: '#047857' }}>
                      +${payrollData?.allowances?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div style={{ background: '#fef2f2', padding: '16px', borderRadius: '8px', border: '1px solid #fecdd3' }}>
                    <span style={{ fontSize: '0.75rem', color: '#b91c1c', fontWeight: 700 }}>DEDUCTIONS</span>
                    <p style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px', color: '#b91c1c' }}>
                      -${payrollData?.deductions?.toLocaleString() || '0'}
                    </p>
                  </div>
                  <div style={{ background: '#e0e7ff', padding: '16px', borderRadius: '8px', border: '1px solid #c7d2fe' }}>
                    <span style={{ fontSize: '0.75rem', color: '#4338ca', fontWeight: 700 }}>NET PAYABLE SALARY</span>
                    <p style={{ fontSize: '1.4rem', fontWeight: 800, marginTop: '4px', color: '#4338ca' }}>
                      ${payrollData?.net_salary?.toLocaleString() || '0'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '20px', background: '#ffffff', border: '1px solid #cbd5e1' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '14px' }}>Salary Paystub History</h3>
                <div className="data-table-container">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th style={{ width: '25%' }}>Pay Period</th>
                        <th style={{ width: '25%' }}>Pay Date</th>
                        <th style={{ width: '25%', textAlign: 'right' }}>Net Amount</th>
                        <th style={{ width: '25%', textAlign: 'center' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payrollData?.history?.map((p, idx) => (
                        <tr key={idx}>
                          <td><strong>{p.month}</strong></td>
                          <td>{p.date}</td>
                          <td style={{ fontWeight: 700, color: 'var(--primary)', textAlign: 'right' }}>${p.net_pay.toLocaleString()}</td>
                          <td style={{ textAlign: 'center' }}><span className="badge badge-present">{p.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
