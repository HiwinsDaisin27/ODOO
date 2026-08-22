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
      padding: '24px 16px',
      width: '260px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      height: 'fit-content',
      minHeight: '400px'
    }}>
      <div style={{ padding: '0 12px 16px 12px', borderBottom: '1px solid var(--border-glass)', marginBottom: '16px' }}>
        <p style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-muted)', fontWeight: 700 }}>
          Admin Panel
        </p>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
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
                gap: '12px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                background: isActive ? 'var(--primary-glow)' : 'transparent',
                color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                fontWeight: isActive ? 600 : 500,
                fontSize: '0.9rem',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)',
                outline: 'none',
                borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent'
              }}
              className={!isActive ? 'btn-sidebar-hover' : ''}
            >
              <Icon size={18} color={isActive ? 'var(--primary)' : 'var(--text-secondary)'} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
