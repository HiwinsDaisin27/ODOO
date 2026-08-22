const express = require('express');
const router = express.Router();

const profileRoutes = require('./profile/routes');
const attendanceRoutes = require('./attendance/routes');
const leaveRoutes = require('./leave/routes');
const payrollRoutes = require('./payroll/routes');

// Define Employee module routes
router.use('/profile', profileRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/leave', leaveRoutes);
router.use('/payroll', payrollRoutes);

module.exports = router;
