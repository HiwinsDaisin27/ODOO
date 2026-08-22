import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { Calendar, Search, SlidersHorizontal, RefreshCw } from 'lucide-react';

export default function OrgAttendance({ onError }) {
  const [logs, setLogs] = useState([]);
  const [dateFilter, setDateFilter] = useState(() => new Date().toISOString().split('T')[0]); // Current date "2026-08-22"
  const [empFilter, setEmpFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getAttendance({
        date: dateFilter,
        employeeId: empFilter,
        status: statusFilter
      });
      setLogs(data);
    } catch (err) {
      if (err.message === 'FORBIDDEN') {
        onError('FORBIDDEN');
      } else {
        console.error('Error fetching org attendance:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [dateFilter, empFilter, statusFilter]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Present': return <span className="badge badge-present">Present</span>;
      case 'Absent': return <span className="badge badge-absent">Absent</span>;
      case 'Half-day': return <span className="badge badge-halfday">Half-day</span>;
      case 'Leave': return <span className="badge badge-leave">Leave</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>
          Organization Attendance Tracking
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Monitor daily work log inputs, timings, and check-in statuses across all active employees.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Filters Row */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Filter by Date</span>
            <div style={{ position: 'relative' }}>
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="input-field"
                style={{ width: '170px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Employee ID</span>
            <div style={{ position: 'relative' }}>
              <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '13px' }} />
              <input
                type="text"
                placeholder="e.g. EMP-002"
                value={empFilter}
                onChange={(e) => setEmpFilter(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '32px', width: '150px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Attendance Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="input-field"
              style={{ width: '160px' }}
            >
              <option value="">All Statuses</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Half-day">Half-day</option>
              <option value="Leave">Leave</option>
            </select>
          </div>

          <button 
            className="btn btn-secondary" 
            onClick={() => {
              setDateFilter(new Date().toISOString().split('T')[0]);
              setEmpFilter('');
              setStatusFilter('');
            }}
            style={{ marginTop: '20px', padding: '9px 16px' }}
          >
            Clear Filters
          </button>
        </div>

        {/* Data Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <RefreshCw size={24} className="animate-spin" />
            <p style={{ marginTop: '8px', fontSize: '0.85rem' }}>Refreshing attendance logs...</p>
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th>Date</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Status</th>
                  <th>Remarks / Action Logs</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{log.employeeId}</td>
                    <td style={{ fontWeight: 600 }}>{log.name}</td>
                    <td>{log.date}</td>
                    <td style={{ color: log.checkIn ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {log.checkIn || '--:--:--'}
                    </td>
                    <td style={{ color: log.checkOut ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {log.checkOut || '--:--:--'}
                    </td>
                    <td>{getStatusBadge(log.status)}</td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                      {log.remarks || 'No notes logged'}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                      No matching attendance records found for selected filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
