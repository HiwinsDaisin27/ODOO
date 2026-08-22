import express from 'express';
import { getDb } from '../../core/database/db.js';
import { authenticateToken } from '../../core/security/middleware.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/v1/employee/profile
router.get('/', (req, res) => {
  const db = getDb();
  const userId = req.user.id;

  try {
    const profile = db.prepare(`
      SELECT u.id, u.employee_id as employeeId, u.email, u.role,
             p.first_name as firstName, p.last_name as lastName,
             (p.first_name || ' ' || p.last_name) as name,
             p.department, p.designation as job_title, p.phone, p.address, p.avatar_url
      FROM users u
      LEFT JOIN employee_profiles p ON u.id = p.user_id
      WHERE u.id = ?
    `).get(userId);

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error retrieving profile' });
  }
});

// PUT /api/v1/employee/profile
router.put('/', (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const { phone, address } = req.body;

  try {
    db.prepare(`
      UPDATE employee_profiles 
      SET phone = COALESCE(?, phone), address = COALESCE(?, address) 
      WHERE user_id = ?
    `).run(phone || null, address || null, userId);

    const updated = db.prepare(`
      SELECT u.id, u.employee_id as employeeId, u.email, u.role,
             (p.first_name || ' ' || p.last_name) as name,
             p.department, p.designation as job_title, p.phone, p.address
      FROM users u
      LEFT JOIN employee_profiles p ON u.id = p.user_id
      WHERE u.id = ?
    `).get(userId);

    res.json({ message: 'Profile updated successfully', ...updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error updating profile' });
  }
});

export default router;
