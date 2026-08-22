const db = require('../../core/database/db');

/**
 * Retrieve all leave requests, filterable by status (Pending, Approved, Rejected).
 */
const getLeaveRequests = (req, res) => {
  try {
    const { status } = req.query;
    let list = db.getLeaveRequests();

    if (status) {
      list = list.filter(l => l.status.toLowerCase() === status.toLowerCase());
    }

    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Server error retrieving leave queue' });
  }
};

/**
 * Approve a pending leave request with comment.
 */
const approveLeaveRequest = (req, res) => {
  try {
    const { id } = req.params;
    const { adminComment } = req.body;

    const request = db.findLeaveRequestById(id);
    if (!request) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ error: `Cannot approve leave request that is already ${request.status}` });
    }

    const updated = db.updateLeaveRequestStatus(id, 'Approved', adminComment || 'Approved by Administrator');

    res.json({
      message: 'Leave request approved successfully',
      leaveRequest: {
        id: updated.id,
        employeeId: updated.employeeId,
        status: updated.status,
        adminComment: updated.adminComment
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error processing leave approval' });
  }
};

/**
 * Reject a pending leave request with comment/reason.
 */
const rejectLeaveRequest = (req, res) => {
  try {
    const { id } = req.params;
    const { adminComment } = req.body;

    const request = db.findLeaveRequestById(id);
    if (!request) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({ error: `Cannot reject leave request that is already ${request.status}` });
    }

    const updated = db.updateLeaveRequestStatus(id, 'Rejected', adminComment || 'Rejected by Administrator');

    res.json({
      message: 'Leave request rejected successfully',
      leaveRequest: {
        id: updated.id,
        employeeId: updated.employeeId,
        status: updated.status,
        adminComment: updated.adminComment
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error processing leave rejection' });
  }
};

module.exports = {
  getLeaveRequests,
  approveLeaveRequest,
  rejectLeaveRequest
};
