const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../config/config');
const { getDb } = require('../database/db');

/**
 * Express Middleware to authenticate JWT Bearer Tokens.
 * Supports standard JWT tokens and "test-<role>" tokens for development / automated tests.
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Token is missing or invalid' });
  }

  // Developer/Test helper to simulate roles without a full auth handshake
  if (token.startsWith('test-')) {
    const mockRole = token.split('-')[1].toUpperCase(); // ADMIN, HR, EMPLOYEE
    const db = getDb();
    
    db.get("SELECT * FROM users WHERE role = ? LIMIT 1", [mockRole], (err, matchingUser) => {
      if (err || !matchingUser) {
        return res.status(401).json({ error: 'Unauthorized: Mock user matching role not found' });
      }
      req.user = {
        id: matchingUser.id,
        email: matchingUser.email,
        role: matchingUser.role,
        name: matchingUser.name
      };
      return next();
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: Token is invalid or expired' });
  }
};

/**
 * Express Middleware enforcing administrative access check.
 * Rejects with 403 Forbidden for non-Admin/HR roles.
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || (req.user.role !== 'ADMIN' && req.user.role !== 'HR')) {
    return res.status(403).json({ error: 'Forbidden: Admin or HR privileges required' });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin
};
