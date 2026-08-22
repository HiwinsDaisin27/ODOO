import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { Search, X, RefreshCw, Edit2, ShieldAlert } from 'lucide-react';

export default function EmployeeManager({ onError, userRole }) {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editRole, setEditRole] = useState('');

  const isHR = (userRole || '').toUpperCase() === 'HR';

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getEmployees(search);
      setEmployees(data);
    } catch (err) {
      if (err.message === 'FORBIDDEN') {
        onError('FORBIDDEN');
      } else {
        console.error('Error fetching employees:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search]);

  const handleSelectEmployee = async (id) => {
    try {
      const data = await adminApi.getEmployeeById(id);
      setSelectedEmployee(data);
      setEditRole(data.role);
      setIsEditing(false);
    } catch (err) {
      console.error('Error fetching employee details:', err);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    try {
      await adminApi.updateEmployee(selectedEmployee.id, editRole);
      handleSelectEmployee(selectedEmployee.id);
      fetchEmployees();
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating employee:', err);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px' }}>
          Employee Directory
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          {isHR ? 'View staff profiles and departments. (Role reassignments are managed by ADMIN)' : 'Monitor system accounts and assign user access permissions.'}
        </p>
      </div>

      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
        {/* Main List */}
        <div className="glass-panel" style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '13px' }} />
            <input
              type="text"
              placeholder="Search by name, email, or employee ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '36px', width: '100%' }}
            />
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
              <RefreshCw size={20} className="animate-spin" />
            </div>
          ) : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th style={{ width: '14%' }}>ID</th>
                    <th style={{ width: '32%' }}>Employee Name</th>
                    <th style={{ width: '18%' }}>Department</th>
                    <th style={{ width: '16%' }}>Position</th>
                    <th style={{ width: '10%', textAlign: 'center' }}>Role</th>
                    <th style={{ width: '10%', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr 
                      key={emp.id} 
                      onClick={() => handleSelectEmployee(emp.id)}
                      style={{ 
                        cursor: 'pointer', 
                        background: selectedEmployee?.id === emp.id ? '#e0e7ff' : 'transparent' 
                      }}
                    >
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{emp.employeeId}</td>
                      <td>
                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{emp.name}</p>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{emp.email}</span>
                        </div>
                      </td>
                      <td>{emp.department}</td>
                      <td>{emp.position}</td>
                      <td style={{ textAlign: 'center' }}>
                        <span className={`role-pill role-${emp.role}`}>
                          {emp.role}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <span className="badge badge-present">Active</span>
                      </td>
                    </tr>
                  ))}
                  {employees.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                        No employees found matching query.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Info panel */}
        {selectedEmployee && (
          <div className="glass-panel" style={{ width: '330px', padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 700 }}>
                Profile Details
              </h3>
              <button 
                onClick={() => setSelectedEmployee(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '12px', borderBottom: '1px solid #e2e8f0' }}>
              <div style={{
                background: '#e0e7ff',
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '1.1rem',
                color: 'var(--primary)',
                fontFamily: 'var(--font-display)'
              }}>
                {selectedEmployee.name.charAt(0)}
              </div>
              <div style={{ overflow: 'hidden' }}>
                <h4 style={{ fontWeight: 700, fontSize: '0.95rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedEmployee.name}</h4>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedEmployee.email}</p>
              </div>
            </div>

            {!isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Employee ID:</span>
                  <strong style={{ color: 'var(--text-primary)' }}>{selectedEmployee.employeeId}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Department:</span>
                  <span>{selectedEmployee.department}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Job Title:</span>
                  <span>{selectedEmployee.position}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>System Access:</span>
                  <span className={`role-pill role-${selectedEmployee.role}`}>
                    {selectedEmployee.role}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Location:</span>
                  <span>{selectedEmployee.address || 'Redmond WA'}</span>
                </div>

                {!isHR ? (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="btn btn-secondary"
                    style={{ marginTop: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    <Edit2 size={13} /> Update Access Role
                  </button>
                ) : (
                  <div style={{ marginTop: '8px', padding: '8px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldAlert size={14} color="var(--warning)" />
                    <span>Role modifications are reserved for System ADMINs.</span>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>System Role</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="form-select"
                  >
                    <option value="EMPLOYEE">EMPLOYEE</option>
                    <option value="HR">HR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                    Save Role
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setIsEditing(false)} 
                    className="btn btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
