import { verifyToken } from './jwt.js';
import { sendError } from '../common/response.js';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return sendError(res, 'UNAUTHORIZED', 'Access token required', 401);
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return sendError(res, 'UNAUTHORIZED', 'Invalid or expired access token', 401);
  }

  req.user = decoded;
  next();
}

export function requireRole(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'UNAUTHORIZED', 'User context missing', 401);
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    // ADMIN role has override privileges across HR & Employee routes
    if (!roles.includes(req.user.role) && req.user.role !== 'ADMIN') {
      return sendError(
        res,
        'FORBIDDEN',
        `Access forbidden: requires ${roles.join(' or ')} permission`,
        403
      );
    }

    next();
  };
}

// Alias middleware for Agent 2 / 3 compatibility
export const verifyTokenMiddleware = authenticateToken;
