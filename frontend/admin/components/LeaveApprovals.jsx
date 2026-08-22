import React, { useState, useEffect } from 'react';
import { adminApi } from '../api/adminApi';
import { CheckCircle, XCircle, Calendar, RefreshCw, X, MessageSquare, Info } from 'lucide-react';

export default function LeaveApprovals({ onError, userRole }) {
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('Pending'); // Pending, Approved, Rejected, All
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [actionRequest, setActionRequest] = useState(null);
  const [actionType, setActionType] = useState('');
  const [comment, setComment] = useState('');

  const isHR = (userRole || '').toUpperCase() === 'HR';

  const fetchLeaveRequests = async () => {
    try {
      setLoading(true);
      const data = await adminApi.getLeaveRequests(activeTab === 'All' ? '' : activeTab);
      setRequests(data);
    } catch (err) {
      if (err.message === 'FORBIDDEN') {
        onError('FORBIDDEN');
      } else {
        console.error('Error fetching leave requests:', err);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveRequests();
  }, [activeTab]);

  const handleOpenActionModal = (req, type) => {
    setActionRequest(req);
    setActionType(type);
    setComment('');
  };

  const handleSubmitAction = async (e) => {
    e.preventDefault();
    if (!actionRequest) return;

    try {
      if (actionType === 'APPROVE') {
        await adminApi.approveLeave(actionRequest.id, comment);
      } else {
        await adminApi.rejectLeave(actionRequest.id, comment);
      }
      setActionRequest(null);
      fetchLeaveRequests();
    } catch (err) {
      console.error('Error handling leave request action:', err);
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'APPROVED') return <span className="badge badge-present">Approved</span>;
    if (s === 'REJECTED') return <span className="badge badge-absent">Rejected</span>;
    return <span className="badge badge-halfday">Pending</span>;
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, marginBottom: '4px' }}>
          Leave Approval Queue
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          {isHR 
            ? 'Evaluate employee time-off applications. (Note: HR leave requests are handled exclusively by System ADMINs).' 
            : 'Evaluate organization-wide leave applications for HR and Employee staff.'}
        </p>
      </div>

      {isHR && (
        <div style={{ padding: '10px 14px', background: '#e0e7ff', border: '1px solid #c7d2fe', borderRadius: '8px', fontSize: '0.8rem', color: '#4338ca', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Info size={16} />
          <span><strong>HR Scope active:</strong> Displaying leave requests for Employee role staff only. HR leave requests are managed by ADMIN.</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
        {['Pending', 'Approved', 'Rejected', 'All'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '6px 16px',
              background: activeTab === tab ? '#e0e7ff' : 'transparent',
              border: 'none',
              color: activeTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              borderRadius: 'var(--radius-sm)',
              outline: 'none',
              transition: 'all var(--transition-fast)'
            }}
          >
            {tab}
          </button>
        ))}
      </div>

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
                  <th style={{ width: '22%' }}>Applicant</th>
                  <th style={{ width: '12%' }}>Leave Type</th>
                  <th style={{ width: '22%' }}>Duration / Date Range</th>
                  <th style={{ width: '22%' }}>Reason / Remarks</th>
                  <th style={{ width: '10%', textAlign: 'center' }}>Status</th>
                  <th style={{ width: '10%' }}>Admin Comments</th>
                  {activeTab === 'Pending' && <th style={{ width: '16%', textAlign: 'center' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{req.name}</p>
                          <span className={`role-pill role-${req.applicantRole || 'EMPLOYEE'}`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                            {req.applicantRole || 'EMPLOYEE'}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{req.employeeId}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-leave">{req.leaveType}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}>
                        <Calendar size={14} color="var(--text-muted)" />
                        <span>{req.startDate} to {req.endDate}</span>
                      </div>
                    </td>
                    <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--text-secondary)' }} title={req.remarks}>
                      "{req.remarks}"
                    </td>
                    <td style={{ textAlign: 'center' }}>{getStatusBadge(req.status)}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '160px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={req.adminComment || ''}>
                      {req.adminComment || <span style={{ color: 'var(--text-muted)' }}>--</span>}
                    </td>
                    {activeTab === 'Pending' && (
                      <td>
                        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleOpenActionModal(req, 'APPROVE')}
                            className="btn"
                            style={{ 
                              padding: '4px 10px', 
                              fontSize: '0.75rem', 
                              height: '32px',
                              background: '#ecfdf5', 
                              color: '#047857', 
                              border: '1px solid #a7f3d0' 
                            }}
                          >
                            <CheckCircle size={13} /> Approve
                          </button>
                          <button
                            onClick={() => handleOpenActionModal(req, 'REJECT')}
                            className="btn"
                            style={{ 
                              padding: '4px 10px', 
                              fontSize: '0.75rem', 
                              height: '32px',
                              background: '#fef2f2', 
                              color: '#b91c1c', 
                              border: '1px solid #fecdd3' 
                            }}
                          >
                            <XCircle size={13} /> Reject
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr>
                    <td colSpan={activeTab === 'Pending' ? 7 : 6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                      No leave requests in this category.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {actionRequest && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.15rem',
                fontWeight: 700,
                color: actionType === 'APPROVE' ? '#047857' : '#b91c1c'
              }}>
                {actionType === 'APPROVE' ? 'Approve Leave Request' : 'Reject Leave Request'}
              </h3>
              <button
                onClick={() => setActionRequest(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '12px', borderRadius: '8px', marginBottom: '16px', fontSize: '0.85rem' }}>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' }}>{actionRequest.name} ({actionRequest.employeeId})</p>
              <p style={{ color: 'var(--text-secondary)' }}>Type: {actionRequest.leaveType} Leave</p>
              <p style={{ color: 'var(--text-secondary)' }}>Dates: {actionRequest.startDate} to {actionRequest.endDate}</p>
            </div>

            <form onSubmit={handleSubmitAction} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MessageSquare size={13} /> Admin Review Comments
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Provide review remarks or reasons..."
                  className="input-field"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="submit"
                  className="btn"
                  style={{
                    flex: 1,
                    background: actionType === 'APPROVE' ? '#059669' : '#dc2626',
                    color: '#fff'
                  }}
                >
                  Confirm Decision
                </button>
                <button
                  type="button"
                  onClick={() => setActionRequest(null)}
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
