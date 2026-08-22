import express from 'express';
import { getDb } from '../../core/database/db.js';
import { authenticateToken } from '../../core/security/middleware.js';
import { sendSuccess, sendError } from '../../core/common/response.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/employee/attendance/today
router.get('/today', (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    const row = db.prepare(`
      SELECT * FROM attendance WHERE user_id = ? AND date = ?
    `).get(userId, todayStr);

    if (!row) {
      return sendSuccess(res, {
        status: 'Not Checked In',
        check_in: null,
        check_out: null
      }, 'Today attendance status');
    }

    return sendSuccess(res, {
      status: row.status.charAt(0) + row.status.slice(1).toLowerCase(),
      check_in: row.check_in,
      check_out: row.check_out
    }, 'Today attendance status');
  } catch (err) {
    console.error(err);
    return sendError(res, 'DB_ERROR', 'Server error fetching attendance', 500);
  }
});

// GET /api/v1/employee/attendance
router.get('/', (req, res) => {
  const db = getDb();
  const userId = req.user.id;

  try {
    const rows = db.prepare(`
      SELECT id, date, check_in, check_out, status, remarks 
      FROM attendance 
      WHERE user_id = ? 
      ORDER BY date DESC
    `).all(userId);

    const history = rows.map(r => ({
      id: r.id,
      date: r.date,
      status: r.status.charAt(0) + r.status.slice(1).toLowerCase(),
      check_in: r.check_in || '--',
      check_out: r.check_out || '--',
      remarks: r.remarks || ''
    }));

    return sendSuccess(res, history, 'Attendance logs history');
  } catch (err) {
    console.error(err);
    return sendError(res, 'DB_ERROR', 'Server error fetching attendance history', 500);
  }
});

// POST /api/v1/employee/attendance/check-in
router.post('/check-in', (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const employeeId = req.user.employeeId || 'EMP-000';
  const todayStr = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toTimeString().split(' ')[0];

  try {
    const existing = db.prepare('SELECT id FROM attendance WHERE user_id = ? AND date = ?').get(userId, todayStr);

    if (existing) {
      db.prepare(`
        UPDATE attendance SET check_in = ?, status = 'PRESENT', remarks = 'On-time arrival' WHERE id = ?
      `).run(nowTime, existing.id);
    } else {
      const attId = `att_${Date.now()}`;
      db.prepare(`
        INSERT INTO attendance (id, user_id, employee_id, date, check_in, status, remarks)
        VALUES (?, ?, ?, ?, ?, 'PRESENT', 'On-time arrival')
      `).run(attId, userId, employeeId, todayStr, nowTime);
    }

    return sendSuccess(res, {
      message: 'Checked in successfully',
      check_in: nowTime,
      status: 'Present'
    }, 'Checked in successfully', 201);
  } catch (err) {
    console.error(err);
    return sendError(res, 'DB_ERROR', 'Server error during check-in', 500);
  }
});

// POST /api/v1/employee/attendance/check-out
router.post('/check-out', (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const todayStr = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toTimeString().split(' ')[0];

  try {
    const existing = db.prepare('SELECT id FROM attendance WHERE user_id = ? AND date = ?').get(userId, todayStr);

    if (!existing) {
      return sendError(res, 'BAD_REQUEST', 'You must check in before checking out', 400);
    }

    db.prepare('UPDATE attendance SET check_out = ? WHERE id = ?').run(nowTime, existing.id);

    return sendSuccess(res, {
      message: 'Checked out successfully',
      check_out: nowTime
    }, 'Checked out successfully');
  } catch (err) {
    console.error(err);
    return sendError(res, 'DB_ERROR', 'Server error during check-out', 500);
  }
});

export default router;
