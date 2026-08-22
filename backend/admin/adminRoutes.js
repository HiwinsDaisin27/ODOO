const express = require('express');
const router = express.Router();

const { authenticateToken, requireAdmin } = require('../core/security/authMiddleware');

const employeeCtrl = require('./employees/employeeAdminController');
const attendanceCtrl = require('./attendance/attendanceAdminController');
const leaveCtrl = require('./leave/leaveAdminController');
const payrollCtrl = require('./payroll/payrollAdminController');

// Secure all admin endpoints with token authentication & elevate checks (Admin or HR)
router.use(authenticateToken);
router.use(requireAdmin);

// Analytics API
router.get('/analytics/summary', payrollCtrl.getAnalyticsSummary);

// Employees API
router.get('/employees', employeeCtrl.getEmployees);
router.get('/employees/:id', employeeCtrl.getEmployeeById);
router.put('/employees/:id', employeeCtrl.updateEmployee);

// Attendance API
router.get('/attendance', attendanceCtrl.getAttendance);

// Leave/Time-Off Approval API
router.get('/leave', leaveCtrl.getLeaveRequests);
router.put('/leave/:id/approve', leaveCtrl.approveLeaveRequest);
router.put('/leave/:id/reject', leaveCtrl.rejectLeaveRequest);

// Payroll & Salary Structure API
router.get('/payroll', payrollCtrl.getPayrollRecords);
router.put('/payroll/:employeeId', payrollCtrl.updateSalaryStructure);

module.exports = router;
