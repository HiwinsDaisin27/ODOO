import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { Users, Clock, FileText, BadgeDollarSign, AlertCircle, RefreshCw } from 'lucide-react';

export default function AdminOverview({ onError }) {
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
    { label: 'Total Employees', value: summary?.totalEmployees || 0, icon: Users, color: '#2563eb', bg: '#eff6ff' },
    { label: 'Checked In Today', value: summary?.presentToday || 0, icon: Clock, color: '#059669', bg: '#ecfdf5' },
    { label: 'Pending Approvals', value: summary?.pendingLeaves || 0, icon: FileText, color: '#d97706', bg: '#fffbeb' },
    { label: 'Monthly Payroll Outlay', value: `$${(summary?.monthlyPayrollOutlay || 0).toLocaleString()}`, icon: BadgeDollarSign, color: '#4f46e5', bg: '#e0e7ff' }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px' }}>
          Overview Dashboard
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Welcome back. Here is your organization health report for today.</p>
      </div>

      <div className="admin-grid">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="glass-panel" style={{ padding: '18px', display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{
                background: kpi.bg,
                padding: '12px',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icon size={22} color={kpi.color} />
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{kpi.label}</span>
                <p style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '2px', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>{kpi.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="glass-panel" style={{ padding: '20px' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 600, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={17} color="var(--primary)" /> System Activity Stream
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ padding: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span className="badge badge-leave">Leave Queue</span>
            <div>
              <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>Jane Smith applied for Sick Leave</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1px' }}>Duration: Aug 25 - Aug 26 | Status: Pending Review</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
