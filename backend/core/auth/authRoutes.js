import { Router } from 'express';
import {
  handleSignUp,
  handleSignIn,
  handleVerifyEmail,
  handleGetMe,
  handleLogout,
  handleProtectedEmployeeDemo,
  handleProtectedHRDemo,
  handleProtectedAdminDemo,
  handleAdminUpdateEmployee
} from './authController.js';
import { authenticateToken, requireRole } from '../security/middleware.js';

const router = Router();

// Public routes
router.post('/signup', handleSignUp);
router.post('/signin', handleSignIn);
router.post('/login', handleSignIn); // Alias for Agent 2 / 3 compatibility
router.post('/verify-email', handleVerifyEmail);

// Protected user routes
router.get('/me', authenticateToken, handleGetMe);
router.post('/logout', authenticateToken, handleLogout);
router.put('/users/:id', authenticateToken, requireRole(['ADMIN', 'HR']), handleAdminUpdateEmployee);

// Protected RBAC demonstration endpoints
router.get('/protected-employee', authenticateToken, requireRole(['EMPLOYEE', 'HR', 'ADMIN']), handleProtectedEmployeeDemo);
router.get('/protected-hr', authenticateToken, requireRole(['HR', 'ADMIN']), handleProtectedHRDemo);
router.get('/protected-admin', authenticateToken, requireRole(['ADMIN']), handleProtectedAdminDemo);

export default router;
