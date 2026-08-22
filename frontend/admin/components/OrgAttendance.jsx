import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { Search, RefreshCw } from 'lucide-react';

export default function OrgAttendance({ onError }) {
  const [logs, setLogs] = useState([]);
  const [dateFilter, setDateFilter] = useState(() => new Date().toISOString().split('T')[0]); // "2026-08-22"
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
    switch (status.toUpperCase()) {
      case 'PRESENT': return <span className="badge badge-present">Present</span>;
      case 'ABSENT': return <span className="badge badge-absent">Absent</span>;
      case 'HALF-DAY': return <span className="badge badge-halfday">Half-day</span>;
      case 'LEAVE': return <span className="badge badge-leave">Leave</span>;
      default: return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px' }}>
          Attendance Ledger Sheets
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Query, filter, and track daily work log timestamps across all departments.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Log Date</span>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="input-field"
              style={{ width: '160px' }}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Employee ID</span>
            <div style={{ position: 'relative' }}>
              <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '10px' }} />
              <input
                type="text"
                placeholder="EMP-002"
                value={empFilter}
                onChange={(e) => setEmpFilter(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '30px', width: '140px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Status Filter</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="form-select"
              style={{ width: '150px' }}
            >
              <option value="">All Statuses</option>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="HALF-DAY">Half-day</option>
              <option value="LEAVE">Leave</option>
            </select>
          </div>

          <button 
            className="btn btn-secondary" 
            onClick={() => {
              setDateFilter(new Date().toISOString().split('T')[0]);
              setEmpFilter('');
              setStatusFilter('');
            }}
            style={{ padding: '8px 14px' }}
          >
            Reset Filters
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <RefreshCw size={24} className="animate-spin" />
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
                  <th>Remarks / Notes</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{log.employeeId}</td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{log.name}</td>
                    <td>{log.date}</td>
                    <td style={{ color: log.checkIn ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {log.checkIn || '--:--:--'}
                    </td>
                    <td style={{ color: log.checkOut ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {log.checkOut || '--:--:--'}
                    </td>
                    <td>{getStatusBadge(log.status)}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontStyle: 'italic' }}>
                      {log.remarks || 'No notes logged'}
                    </td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                      No matching attendance records found.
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
