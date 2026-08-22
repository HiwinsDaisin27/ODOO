import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { Search, X, RefreshCw, Edit2 } from 'lucide-react';

export default function EmployeeManager({ onError }) {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form states for editing
  const [editRole, setEditRole] = useState('');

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
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>
          Employee Registry
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Monitor system accounts and assign user access permissions (ADMIN/HR/EMPLOYEE).
        </p>
      </div>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        {/* Main List */}
        <div className="glass-panel" style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ position: 'relative', width: '100%' }}>
            <Search size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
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
            <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
              <RefreshCw size={20} className="animate-spin" />
            </div>
          ) : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee Name</th>
                    <th>Department</th>
                    <th>Position</th>
                    <th>Access Role</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map((emp) => (
                    <tr 
                      key={emp.id} 
                      onClick={() => handleSelectEmployee(emp.id)}
                      style={{ cursor: 'pointer', background: selectedEmployee?.id === emp.id ? 'var(--primary-glow)' : 'transparent' }}
                    >
                      <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{emp.employeeId}</td>
                      <td>
                        <div>
                          <p style={{ fontWeight: 600 }}>{emp.name}</p>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{emp.email}</span>
                        </div>
                      </td>
                      <td>{emp.department}</td>
                      <td>{emp.position}</td>
                      <td>
                        <span className={`badge ${emp.role !== 'EMPLOYEE' ? 'badge-present' : 'badge-leave'}`}>
                          {emp.role}
                        </span>
                      </td>
                      <td>
                        <span style={{ color: 'var(--secondary)', fontWeight: 600, fontSize: '0.85rem' }}>Active</span>
                      </td>
                    </tr>
                  ))}
                  {employees.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                        No employees found.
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
          <div className="glass-panel" style={{ width: '380px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700 }}>
                Profile Card
              </h3>
              <button 
                onClick={() => setSelectedEmployee(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--border-glass)' }}>
              <div style={{
                background: 'var(--primary-glow)',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid rgba(99, 102, 241, 0.2)',
                fontWeight: 700,
                fontSize: '1.25rem',
                color: 'var(--primary)',
                fontFamily: 'var(--font-display)'
              }}>
                {selectedEmployee.name.charAt(0)}
              </div>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '1rem' }}>{selectedEmployee.name}</h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{selectedEmployee.email}</p>
              </div>
            </div>

            {!isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.85rem' }}>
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
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>System Access:</span>
                  <span className={`badge ${selectedEmployee.role !== 'EMPLOYEE' ? 'badge-present' : 'badge-leave'}`}>
                    {selectedEmployee.role}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Location:</span>
                  <span>{selectedEmployee.address}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Join Date:</span>
                  <span>{selectedEmployee.joinedDate}</span>
                </div>

                <button 
                  onClick={() => setIsEditing(true)}
                  className="btn btn-secondary"
                  style={{ marginTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <Edit2 size={14} /> Update Access Role
                </button>
              </div>
            ) : (
              <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>System Role</label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value)}
                    className="input-field"
                  >
                    <option value="EMPLOYEE">EMPLOYEE</option>
                    <option value="HR">HR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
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
