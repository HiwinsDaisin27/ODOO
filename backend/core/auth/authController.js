import { AuthService } from './authService.js';
import { sendSuccess, sendError } from '../common/response.js';

export async function handleSignUp(req, res, next) {
  try {
    const result = await AuthService.registerUser(req.body);
    return sendSuccess(res, result, 'User registered successfully', 201);
  } catch (error) {
    next(error);
  }
}

export async function handleSignIn(req, res, next) {
  try {
    const result = await AuthService.loginUser(req.body);
    return sendSuccess(res, result, 'Authentication successful', 200);
  } catch (error) {
    next(error);
  }
}

export async function handleVerifyEmail(req, res, next) {
  try {
    const result = await AuthService.verifyEmail(req.body.token);
    return sendSuccess(res, result, 'Email verified successfully', 200);
  } catch (error) {
    next(error);
  }
}

export async function handleGetMe(req, res, next) {
  try {
    const profile = await AuthService.getUserProfile(req.user.id);
    return sendSuccess(res, { user: profile }, 'User profile retrieved', 200);
  } catch (error) {
    next(error);
  }
}

export async function handleLogout(req, res) {
  return sendSuccess(res, null, 'Logged out successfully', 200);
}

export async function handleProtectedEmployeeDemo(req, res) {
  return sendSuccess(res, {
    message: 'Welcome to Employee Protected Resource',
    user: req.user
  });
}

export async function handleProtectedHRDemo(req, res) {
  return sendSuccess(res, {
    message: 'Welcome to HR Protected Resource',
    user: req.user
  });
}

export async function handleProtectedAdminDemo(req, res) {
  return sendSuccess(res, {
    message: 'Welcome to Admin System Management',
    user: req.user
  });
}

export async function handleAdminUpdateEmployee(req, res, next) {
  try {
    const { id } = req.params;
    const updatedProfile = await AuthService.updateUserProfileByAdmin(id, req.body);
    return sendSuccess(res, { user: updatedProfile }, 'Employee record updated successfully', 200);
  } catch (error) {
    next(error);
  }
}
