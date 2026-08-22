import express from 'express';
import { getDb } from '../../core/database/db.js';
import { authenticateToken } from '../../core/security/middleware.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/employee/leave
router.get('/', (req, res) => {
  const db = getDb();
  const userId = req.user.id;

  try {
    const rows = db.prepare(`
      SELECT id, leave_type as type, start_date, end_date, status, reason as remarks, admin_comments as adminComment
      FROM leave_requests
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(userId);

    const history = rows.map(r => ({
      id: r.id,
      type: r.type.charAt(0) + r.type.slice(1).toLowerCase() + ' Leave',
      start_date: r.start_date,
      end_date: r.end_date,
      status: r.status.charAt(0) + r.status.slice(1).toLowerCase(),
      remarks: r.remarks || '',
      adminComment: r.adminComment || ''
    }));

    res.json(history);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving leave history' });
  }
});

// POST /api/v1/employee/leave
router.post('/', (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const employeeId = req.user.employeeId || 'EMP-000';
  const { type, start_date, end_date, remarks, reason } = req.body;

  const leaveTypeRaw = (type || 'PAID').toUpperCase().replace(' LEAVE', '');
  const validTypes = ['PAID', 'SICK', 'UNPAID'];
  const leaveType = validTypes.includes(leaveTypeRaw) ? leaveTypeRaw : 'PAID';

  const leaveReason = remarks || reason || 'No remarks provided';

  if (!start_date || !end_date) {
    return res.status(400).json({ error: 'start_date and end_date are required' });
  }

  try {
    const leaveId = `lv_${Date.now()}`;
    db.prepare(`
      INSERT INTO leave_requests (id, user_id, employee_id, leave_type, start_date, end_date, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING')
    `).run(leaveId, userId, employeeId, leaveType, start_date, end_date, leaveReason);

    res.status(201).json({
      message: 'Leave application submitted successfully',
      leave: {
        id: leaveId,
        type: leaveType.charAt(0) + leaveType.slice(1).toLowerCase() + ' Leave',
        start_date,
        end_date,
        status: 'Pending',
        remarks: leaveReason
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error submitting leave application' });
  }
});

export default router;
