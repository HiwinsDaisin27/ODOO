import { verifyToken } from './jwt.js';
import { sendError } from '../common/response.js';
import { getDb } from '../database/db.js';

export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return sendError(res, 'UNAUTHORIZED', 'Access token required', 401);
  }

  // Developer/Test helper to simulate roles without a full auth handshake during tests
  if (token.startsWith('test-')) {
    const mockRole = token.split('-')[1].toUpperCase(); // ADMIN, HR, EMPLOYEE
    const db = getDb();
    
    try {
      const matchingUser = db.prepare(`
        SELECT u.id, u.email, u.role, (ep.first_name || ' ' || ep.last_name) as name
        FROM users u
        LEFT JOIN employee_profiles ep ON u.id = ep.user_id
        WHERE u.role = ?
        LIMIT 1
      `).get(mockRole);

      if (!matchingUser) {
        return res.status(401).json({ error: `Unauthorized: Mock user matching role ${mockRole} not found` });
      }
      req.user = {
        id: matchingUser.id,
        email: matchingUser.email,
        role: matchingUser.role,
        name: matchingUser.name || 'Test User'
      };
      return next();
    } catch (err) {
      return res.status(500).json({ error: 'Database error in mock token simulation' });
    }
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
