import express from 'express';
import profileRoutes from './profile/routes.js';
import attendanceRoutes from './attendance/routes.js';
import leaveRoutes from './leave/routes.js';
import payrollRoutes from './payroll/routes.js';

const router = express.Router();

router.use('/profile', profileRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/leave', leaveRoutes);
router.use('/payroll', payrollRoutes);

export default router;
