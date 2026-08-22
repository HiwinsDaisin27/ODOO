import express from 'express';
import { authenticateToken, requireRole } from '../core/security/middleware.js';
import * as employeeCtrl from './employees/employeeAdminController.js';
import * as attendanceCtrl from './attendance/attendanceAdminController.js';
import * as leaveCtrl from './leave/leaveAdminController.js';
import * as payrollCtrl from './payroll/payrollAdminController.js';

const router = express.Router();

// Secure all admin endpoints with token authentication & elevate checks (Admin or HR)
router.use(authenticateToken);
router.use(requireRole(['ADMIN', 'HR']));

// Analytics API
router.get('/analytics/summary', payrollCtrl.getAnalyticsSummary);

// Employees API
router.get('/employees', employeeCtrl.getEmployees);
router.get('/employees/:id', employeeCtrl.getEmployeeById);
router.put('/employees/:id', employeeCtrl.updateEmployee);

// Attendance API
router.get('/attendance', attendanceCtrl.getAttendance);

// ----------------------------------------------------
// Dayflow Contract Required Endpoints
// Base Path: /api/v1/admin
// ----------------------------------------------------

// 1. Leave approvals routes
router.get('/leave/requests', leaveCtrl.getLeaveRequests);
router.post('/leave/approval', leaveCtrl.approveRejectLeave);

// 2. Payroll configuration routes
router.get('/payroll', payrollCtrl.getPayrollRecords);
router.put('/payroll/salary-structure', payrollCtrl.updateSalaryStructure);

// Keep legacy endpoints mapped under original controllers as fallback
router.get('/leave', leaveCtrl.getLeaveRequests);
router.put('/leave/:id/approve', (req, res, next) => {
  req.body.status = 'APPROVED';
  req.body.requestId = req.params.id;
  leaveCtrl.approveRejectLeave(req, res, next);
});
router.put('/leave/:id/reject', (req, res, next) => {
  req.body.status = 'REJECTED';
  req.body.requestId = req.params.id;
  leaveCtrl.approveRejectLeave(req, res, next);
});
router.put('/payroll/:employeeId', (req, res, next) => {
  req.body.employeeId = req.params.employeeId;
  payrollCtrl.updateSalaryStructure(req, res, next);
});

export default router;
