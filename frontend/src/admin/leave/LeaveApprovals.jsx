import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { CheckCircle, XCircle, Calendar, RefreshCw, X, MessageSquare } from 'lucide-react';

export default function LeaveApprovals({ onError }) {
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('Pending'); // Pending, Approved, Rejected, All
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [actionRequest, setActionRequest] = useState(null); // request object
  const [actionType, setActionType] = useState(''); // 'APPROVE' or 'REJECT'
  const [comment, setComment] = useState('');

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

  const getStatusStyle = (status) => {
    switch (status) {
      case 'Approved': return { color: 'var(--secondary)', fontWeight: 700 };
      case 'Rejected': return { color: 'var(--danger)', fontWeight: 700 };
      default: return { color: 'var(--warning)', fontWeight: 700 };
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>
          Leave & Time-Off Approvals
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
          Approve or reject employee leave applications with comments. Status changes propagate instantly.
        </p>
      </div>

      {/* Tabs Menu */}
      <div style={{ display: 'flex', gap: '10px', borderBottom: '1px solid var(--border-glass)', pb: '12px' }}>
        {['Pending', 'Approved', 'Rejected', 'All'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: '8px 18px',
              background: activeTab === tab ? 'var(--primary-glow)' : 'transparent',
              border: 'none',
              color: activeTab === tab ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 600,
              fontSize: '0.9rem',
              cursor: 'pointer',
              borderRadius: 'var(--radius-sm) var(--radius-sm) 0 0',
              borderBottom: activeTab === tab ? '2px solid var(--primary)' : '2px solid transparent',
              outline: 'none',
              transition: 'all var(--transition-fast)'
            }}
          >
            {tab} Applications
          </button>
        ))}
      </div>

      {/* List Queue */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            <RefreshCw size={24} className="animate-spin" />
          </div>
        ) : (
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Duration / Date Range</th>
                  <th>Reason / Remarks</th>
                  <th>Status</th>
                  <th>Admin Comments</th>
                  {activeTab === 'Pending' && <th style={{ textAlign: 'center' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td>
                      <div>
                        <p style={{ fontWeight: 600 }}>{req.name}</p>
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
                    <td style={{ maxWidth: '240px', fontStyle: 'italic', fontSize: '0.8rem' }}>
                      "{req.remarks}"
                    </td>
                    <td style={getStatusStyle(req.status)}>{req.status}</td>
                    <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', maxWidth: '200px' }}>
                      {req.adminComment || <span style={{ color: 'var(--text-muted)' }}>--</span>}
                    </td>
                    {activeTab === 'Pending' && (
                      <td>
                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                          <button
                            onClick={() => handleOpenActionModal(req, 'APPROVE')}
                            className="btn btn-primary"
                            style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'var(--secondary)', boxShadow: 'none' }}
                          >
                            <CheckCircle size={14} /> Approve
                          </button>
                          <button
                            onClick={() => handleOpenActionModal(req, 'REJECT')}
                            className="btn btn-danger"
                            style={{ padding: '6px 12px', fontSize: '0.75rem', boxShadow: 'none' }}
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {requests.length === 0 && (
                  <tr>
                    <td colSpan={activeTab === 'Pending' ? 7 : 6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px' }}>
                      No leave applications in this queue.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Action Decision Comment Modal */}
      {actionRequest && (
        <div className="modal-overlay">
          <div className="glass-panel modal-content animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.2rem',
                fontWeight: 700,
                color: actionType === 'APPROVE' ? 'var(--secondary)' : 'var(--danger)'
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

            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '14px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>
              <p style={{ fontWeight: 600, marginBottom: '4px' }}>{actionRequest.name} ({actionRequest.employeeId})</p>
              <p style={{ color: 'var(--text-secondary)' }}>Type: {actionRequest.leaveType} Leave</p>
              <p style={{ color: 'var(--text-secondary)' }}>Dates: {actionRequest.startDate} to {actionRequest.endDate}</p>
              <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '6px' }}>Reason: "{actionRequest.remarks}"</p>
            </div>

            <form onSubmit={handleSubmitAction} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MessageSquare size={12} /> Add Decision Remarks / Comments
                </label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="e.g. Handover checklist submitted..."
                  className="input-field"
                  style={{ minHeight: '80px', resize: 'vertical' }}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                <button
                  type="submit"
                  className="btn"
                  style={{
                    flex: 1,
                    background: actionType === 'APPROVE' ? 'var(--secondary)' : 'var(--danger)',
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
