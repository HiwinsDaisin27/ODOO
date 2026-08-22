import { getDb } from '../../core/database/db.js';

/**
 * Retrieve leave requests from SQLite leave_requests table with RBAC scope:
 * - HR users can ONLY see leave requests from 'EMPLOYEE' users.
 * - ADMIN users can see leave requests from 'EMPLOYEE' and 'HR' users.
 */
export function getLeaveRequests(req, res) {
  const db = getDb();
  const { status } = req.query;
  const callerRole = (req.user?.role || 'ADMIN').toUpperCase();

  let sql = `
    SELECT lr.id, lr.user_id as userId, lr.employee_id as employeeId, 
           lr.leave_type as leaveType, lr.start_date as startDate, 
           lr.end_date as endDate, lr.reason, lr.status, lr.admin_comments as adminComment,
           u.role as applicantRole,
           (ep.first_name || ' ' || ep.last_name) as name
    FROM leave_requests lr
    JOIN users u ON lr.user_id = u.id
    LEFT JOIN employee_profiles ep ON u.id = ep.user_id
    WHERE 1=1
  `;
  const params = [];

  // HR scope restriction: HR cannot view leave requests of other HRs or ADMINs
  if (callerRole === 'HR') {
    sql += " AND u.role = 'EMPLOYEE'";
  } else if (callerRole === 'ADMIN') {
    // ADMIN manages HR and EMPLOYEE leave requests
    sql += " AND u.role IN ('EMPLOYEE', 'HR')";
  }

  if (status) {
    sql += " AND lr.status = ?";
    params.push(status.toUpperCase());
  }

  try {
    const rows = db.prepare(sql).all(...params);

    const formatted = rows.map(r => ({
      id: r.id,
      userId: r.userId,
      employeeId: r.employeeId,
      name: r.name || 'Anonymous',
      applicantRole: r.applicantRole,
      leaveType: r.leaveType.charAt(0) + r.leaveType.slice(1).toLowerCase(), // SICK -> Sick
      startDate: r.startDate,
      endDate: r.endDate,
      remarks: r.reason || '',
      status: r.status.charAt(0) + r.status.slice(1).toLowerCase(), // PENDING -> Pending
      adminComment: r.adminComment
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving leave queue' });
  }
}

/**
 * Approve or Reject a leave request with remarks/comments.
 * HR can ONLY approve/reject leave for EMPLOYEE role users.
 * ADMIN approves/rejects leave for HR and EMPLOYEE role users.
 */
export function approveRejectLeave(req, res) {
  const db = getDb();
  const callerRole = (req.user?.role || 'ADMIN').toUpperCase();
  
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

  try {
    // Verify target applicant's role
    const leaveReq = db.prepare(`
      SELECT lr.id, u.role as applicantRole 
      FROM leave_requests lr
      JOIN users u ON lr.user_id = u.id 
      WHERE lr.id = ?
    `).get(targetId);

    if (!leaveReq) {
      return res.status(404).json({ error: 'Leave request not found' });
    }

    if (callerRole === 'HR' && leaveReq.applicantRole !== 'EMPLOYEE') {
      return res.status(403).json({ error: 'Forbidden: HR managers can only approve or reject leave for Employees' });
    }

    db.prepare("UPDATE leave_requests SET status = ?, admin_comments = ? WHERE id = ?")
      .run(targetStatus, targetComment || '', targetId);

    res.json({
      message: 'Leave request status updated successfully',
      leaveRequest: {
        id: targetId,
        status: targetStatus.charAt(0) + targetStatus.slice(1).toLowerCase(),
        adminComment: targetComment
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating leave request' });
  }
}
