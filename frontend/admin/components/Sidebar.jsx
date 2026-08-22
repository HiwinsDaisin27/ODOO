import React from 'react';
import { LayoutDashboard, Users, Clock, CalendarCheck, Landmark } from 'lucide-react';

export default function Sidebar({ currentTab, setCurrentTab }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', label: 'Employee Registry', icon: Users },
    { id: 'attendance', label: 'Org Attendance', icon: Clock },
    { id: 'leave', label: 'Leave Requests', icon: CalendarCheck },
    { id: 'payroll', label: 'Payroll & Salaries', icon: Landmark }
  ];

  return (
    <aside className="glass-panel" style={{
      padding: '20px 14px',
      width: '240px',
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      height: 'fit-content',
      background: '#ffffff',
      border: '1px solid #e2e8f0'
    }}>
      <div style={{ padding: '0 10px 12px 10px', borderBottom: '1px solid #e2e8f0', marginBottom: '8px' }}>
        <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', fontWeight: 700 }}>
          Admin Navigation
        </p>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: isActive ? '#e0e7ff' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? 700 : 500,
                fontSize: '0.875rem',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                outline: 'none',
                borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent'
              }}
            >
              <Icon size={17} color={isActive ? 'var(--primary)' : 'var(--text-secondary)'} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
