import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { Users, Clock, FileText, BadgeDollarSign, AlertCircle, RefreshCw } from 'lucide-react';

export default function AdminDashboard({ onError }) {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getAnalyticsSummary();
      setSummary(data);
    } catch (err) {
      if (err.message === 'FORBIDDEN') {
        onError('FORBIDDEN');
      } else {
        console.error('Error fetching analytics summary:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <RefreshCw size={24} className="animate-spin" style={{ marginBottom: '8px' }} />
        <p>Loading analytics data...</p>
      </div>
    );
  }

  const kpis = [
    { label: 'Total Employees', value: summary?.totalEmployees || 0, icon: Users, color: '#3b82f6' },
    { label: 'Checked In Today', value: summary?.presentToday || 0, icon: Clock, color: '#10b981' },
    { label: 'Pending Approvals', value: summary?.pendingLeaves || 0, icon: FileText, color: '#f59e0b' },
    { label: 'Monthly Payroll', value: `$${(summary?.monthlyPayrollOutlay || 0).toLocaleString()}`, icon: BadgeDollarSign, color: '#6366f1' }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>
          Overview Dashboard
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Welcome back. Here is your system health report for today.</p>
      </div>

      {/* KPI Cards */}
      <div className="admin-grid">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{
                background: `${kpi.color}15`,
                padding: '12px',
                borderRadius: '12px',
                border: `1px solid ${kpi.color}30`
              }}>
                <Icon size={24} color={kpi.color} />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{kpi.label}</span>
                <p style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '4px', fontFamily: 'var(--font-display)' }}>{kpi.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Alerts & Integrations */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={18} color="var(--primary)" /> System Notification Feed
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.01)', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <span className="badge badge-leave" style={{ marginTop: '2px' }}>Leave Queue</span>
            <div>
              <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>Jane Smith applied for Sick Leave</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Duration: Aug 25 - Aug 26 | Status: Pending Approval</p>
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '14px', background: 'rgba(255, 255, 255, 0.01)', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <span className="badge badge-halfday" style={{ marginTop: '2px' }}>Attendance</span>
            <div>
              <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>Robert Davis marked check-in</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>Registered check-in time: 08:45 AM | Status: Present</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
