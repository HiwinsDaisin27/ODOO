const { getDb } = require('../../core/database/db');

/**
 * Retrieve all leave requests from SQLite leave_requests table.
 * Supports status filtering (PENDING, APPROVED, REJECTED).
 */
const getLeaveRequests = (req, res) => {
  const db = getDb();
  const { status } = req.query;

  let sql = `
    SELECT lr.id, lr.user_id as userId, lr.employee_id as employeeId, 
           lr.leave_type as leaveType, lr.start_date as startDate, 
           lr.end_date as endDate, lr.reason, lr.status, lr.admin_comments as adminComment,
           u.name
    FROM leave_requests lr
    JOIN users u ON lr.user_id = u.id
  `;
  const params = [];

  if (status) {
    sql += " WHERE lr.status = ?";
    params.push(status.toUpperCase());
  }

  db.all(sql, params, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Server error retrieving leave queue' });
    }

    const formatted = rows.map(r => ({
      id: r.id,
      userId: r.userId,
      employeeId: r.employeeId,
      name: r.name || 'Anonymous',
      leaveType: r.leaveType.charAt(0) + r.leaveType.slice(1).toLowerCase(), // SICK -> Sick
      startDate: r.startDate,
      endDate: r.endDate,
      remarks: r.reason || '',
      status: r.status.charAt(0) + r.status.slice(1).toLowerCase(), // PENDING -> Pending
      adminComment: r.adminComment
    }));

    res.json(formatted);
  });
};

/**
 * Approve or Reject a leave request with remarks/comments.
 * Body: { requestId, status: 'APPROVED'|'REJECTED', adminComments }
 */
const approveRejectLeave = (req, res) => {
  const db = getDb();
  
  // Destructure supporting both variations (requestId/id, adminComments/adminComment) for compatibility
  const { requestId, id, status, adminComments, adminComment } = req.body;
  
  const targetId = requestId || id;
  const targetStatus = (status || '').toUpperCase();
  const targetComment = adminComments !== undefined ? adminComments : adminComment;

  if (!targetId || !targetStatus) {
    return res.status(400).json({ error: 'requestId and status (APPROVED/REJECTED) are required' });
  }

  if (targetStatus !== 'APPROVED' && targetStatus !== 'REJECTED') {
    return res.status(400).json({ error: 'status must be either APPROVED or REJECTED' });
  }

  db.run(
    "UPDATE leave_requests SET status = ?, admin_comments = ? WHERE id = ?",
    [targetStatus, targetComment || '', targetId],
    function(err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Server error updating leave request' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Leave request not found' });
      }

      res.json({
        message: 'Leave request status updated successfully',
        leaveRequest: {
          id: targetId,
          status: targetStatus.charAt(0) + targetStatus.slice(1).toLowerCase(),
          adminComment: targetComment
        }
      });
    }
  );
};

module.exports = {
  getLeaveRequests,
  approveRejectLeave
};
