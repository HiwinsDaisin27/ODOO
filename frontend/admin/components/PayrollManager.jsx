import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { Edit3, X, RefreshCw } from 'lucide-react';

export default function PayrollManager({ onError }) {
  const [payrolls, setPayrolls] = useState([]);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modal edit states
  const [editBasic, setEditBasic] = useState(0);
  const [editAllowances, setEditAllowances] = useState(0);
  const [editDeductions, setEditDeductions] = useState(0);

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
      // Find matching employee to get user_id or execute via matching query
      const employees = await adminApi.getEmployees(selectedPayroll.name);
      const match = employees.find(e => e.employeeId === selectedPayroll.employeeId);
      const targetUserId = match ? match.id : selectedPayroll.employeeId;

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
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>
          Payroll & Salary Management
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Adjust salaries, allowance splits and tax deductions company-wide. Changes update net outlay totals instantly.
        </p>
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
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
                  <th>Department</th>
                  <th>Basic Salary</th>
                  <th>Allowances</th>
                  <th>Deductions</th>
                  <th style={{ color: 'var(--primary)', fontWeight: 700 }}>Net Salary</th>
                  <th>Last Payday</th>
                  <th style={{ textAlign: 'center' }}>Configure</th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((pay) => (
                  <tr key={pay.employeeId}>
                    <td style={{ fontWeight: 600, color: 'var(--primary)' }}>{pay.employeeId}</td>
                    <td style={{ fontWeight: 600 }}>{pay.name}</td>
                    <td>{pay.department}</td>
                    <td>${pay.basicSalary.toLocaleString()}</td>
                    <td>${pay.allowances.toLocaleString()}</td>
                    <td>${pay.deductions.toLocaleString()}</td>
                    <td style={{ color: 'var(--primary)', fontWeight: 700, fontSize: '0.95rem' }}>
                      ${pay.netSalary.toLocaleString()}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{pay.lastPaidDate}</td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <button
                          onClick={() => handleOpenEditModal(pay)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                        >
                          <Edit3 size={12} /> Adjust Salary
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedPayroll && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700 }}>
                Adjust Salary Structure
              </h3>
              <button
                onClick={() => setSelectedPayroll(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '14px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>
              <p style={{ fontWeight: 600 }}>{selectedPayroll.name}</p>
              <p style={{ color: 'var(--text-secondary)' }}>Employee ID: {selectedPayroll.employeeId}</p>
              <p style={{ color: 'var(--text-secondary)' }}>Department: {selectedPayroll.department}</p>
            </div>

            <form onSubmit={handleSaveStructure} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Basic Monthly Salary ($)</label>
                <input
                  type="number"
                  value={editBasic}
                  onChange={(e) => setEditBasic(e.target.value)}
                  className="input-field"
                  min="0"
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Allowances ($)</label>
                <input
                  type="number"
                  value={editAllowances}
                  onChange={(e) => setEditAllowances(e.target.value)}
                  className="input-field"
                  min="0"
                  required
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Deductions ($)</label>
                <input
                  type="number"
                  value={editDeductions}
                  onChange={(e) => setEditDeductions(e.target.value)}
                  className="input-field"
                  min="0"
                  required
                />
              </div>

              <div className="glass-panel" style={{
                padding: '16px',
                background: 'var(--primary-glow)',
                border: '1px solid rgba(99, 102, 241, 0.2)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '6px'
              }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Calculated Net Salary</span>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Basic + Allowances - Deductions</p>
                </div>
                <strong style={{ fontSize: '1.25rem', color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>
                  ${computedNet.toLocaleString()}
                </strong>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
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
