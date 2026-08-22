import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { Edit3, X, RefreshCw, Info } from 'lucide-react';

export default function PayrollManager({ onError, userRole }) {
  const [payrolls, setPayrolls] = useState([]);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal edit states
  const [editBasic, setEditBasic] = useState(0);
  const [editAllowances, setEditAllowances] = useState(0);
  const [editDeductions, setEditDeductions] = useState(0);

  const isHR = (userRole || '').toUpperCase() === 'HR';

  const fetchPayroll = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getPayroll();
      setPayrolls(data);
    } catch (err) {
      if (err.message === 'FORBIDDEN') {
        onError('FORBIDDEN');
      } else {
        console.error('Error fetching payroll records:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, []);

  const handleOpenEditModal = (payroll) => {
    setSelectedPayroll(payroll);
    setEditBasic(payroll.basicSalary);
    setEditAllowances(payroll.allowances);
    setEditDeductions(payroll.deductions);
  };

  const handleSaveStructure = async (e) => {
    e.preventDefault();
    if (!selectedPayroll) return;

    try {
      const employees = await adminApi.getEmployees(selectedPayroll.name);
      const match = employees.find(e => e.employeeId === selectedPayroll.employeeId);
      const targetUserId = match ? match.id : (selectedPayroll.userId || selectedPayroll.employeeId);

      await adminApi.updateSalaryStructure(
        targetUserId,
        Number(editBasic),
        Number(editAllowances),
        Number(editDeductions)
      );
      setSelectedPayroll(null);
      fetchPayroll();
    } catch (err) {
      console.error('Error updating salary structure:', err);
    }
  };

  const computedNet = Number(editBasic) + Number(editAllowances) - Number(editDeductions);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px' }}>
          Payroll & Salary Management
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          {isHR 
            ? 'Adjust salary structures for Employees. (Note: HR payroll structures are managed by ADMIN).'
            : 'Adjust salaries, allowance splits and tax deductions company-wide for HR and Employee staff.'}
        </p>
      </div>

      {isHR && (
        <div style={{ padding: '10px 14px', background: '#e0e7ff', border: '1px solid #c7d2fe', borderRadius: '8px', fontSize: '0.8rem', color: '#4338ca', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Info size={16} />
          <span><strong>HR Scope active:</strong> Displaying payroll records for Employee role staff only. HR payroll is managed by ADMIN.</span>
        </div>
      )}

      <div className="glass-panel" style={{ padding: '16px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <RefreshCw size={24} className="animate-spin" />
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '12%' }}>ID</th>
                  <th style={{ width: '22%' }}>Employee Name</th>
                  <th style={{ width: '16%' }}>Department</th>
                  <th style={{ width: '12%', textAlign: 'right' }}>Basic Salary</th>
                  <th style={{ width: '12%', textAlign: 'right' }}>Allowances</th>
                  <th style={{ width: '12%', textAlign: 'right' }}>Deductions</th>
                  <th style={{ width: '14%', textAlign: 'right', color: 'var(--primary)', fontWeight: 700 }}>Net Salary</th>
                  <th style={{ width: '12%', textAlign: 'center' }}>Configure</th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((pay) => (
                  <tr key={pay.employeeId}>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{pay.employeeId}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{pay.name}</span>
                        <span className={`role-pill role-${pay.role || 'EMPLOYEE'}`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                          {pay.role || 'EMPLOYEE'}
                        </span>
                      </div>
                    </td>
                    <td>{pay.department}</td>
                    <td style={{ textAlign: 'right' }}>${pay.basicSalary.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: '#047857' }}>+${pay.allowances.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: '#b91c1c' }}>-${pay.deductions.toLocaleString()}</td>
                    <td style={{ textAlign: 'right', color: 'var(--primary)', fontWeight: 800, fontSize: '0.95rem' }}>
                      ${pay.netSalary.toLocaleString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleOpenEditModal(pay)}
                          className="btn btn-secondary"
                          style={{ padding: '4px 10px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                        >
                          <Edit3 size={13} /> Adjust Salary
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {payrolls.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                      No payroll records available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPayroll && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700 }}>
                Adjust Salary Structure
              </h3>
              <button
                onClick={() => setSelectedPayroll(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem' }}>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{selectedPayroll.name}</p>
              <p style={{ color: 'var(--text-secondary)' }}>Employee ID: {selectedPayroll.employeeId} | Dept: {selectedPayroll.department}</p>
            </div>

            <form onSubmit={handleSaveStructure} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label">Basic Monthly Salary ($)</label>
                <input
                  type="number"
                  value={editBasic}
                  onChange={(e) => setEditBasic(e.target.value)}
                  className="input-field"
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Allowances ($)</label>
                <input
                  type="number"
                  value={editAllowances}
                  onChange={(e) => setEditAllowances(e.target.value)}
                  className="input-field"
                  min="0"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Deductions ($)</label>
                <input
                  type="number"
                  value={editDeductions}
                  onChange={(e) => setEditDeductions(e.target.value)}
                  className="input-field"
                  min="0"
                  required
                />
              </div>

              <div style={{
                padding: '14px',
                background: '#e0e7ff',
                borderRadius: '8px',
                border: '1px solid #c7d2fe',
                display: 'flex',
                justify: 'space-between',
                alignItems: 'center',
                marginTop: '4px'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#4338ca', fontWeight: 600 }}>CALCULATED NET SALARY</span>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Basic + Allowances - Deductions</p>
                </div>
                <strong style={{ fontSize: '1.25rem', color: '#4338ca', fontFamily: 'var(--font-display)' }}>
                  ${computedNet.toLocaleString()}
                </strong>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Apply & Save Structure
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPayroll(null)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
