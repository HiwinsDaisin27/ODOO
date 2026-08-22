import { getDb } from '../database/db.js';
import { hashPassword, comparePassword } from '../security/hash.js';
import { generateToken } from '../security/jwt.js';

export class AuthService {
  static async registerUser({ employeeId, email, password, role = 'EMPLOYEE', firstName = '', lastName = '' }) {
    const db = getDb();
    
    // Validate inputs
    if (!employeeId || !email || !password) {
      throw { name: 'ValidationError', message: 'Employee ID, Email, and Password are required' };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw { name: 'ValidationError', message: 'Invalid email address format' };
    }

    if (password.length < 6) {
      throw { name: 'ValidationError', message: 'Password must be at least 6 characters long' };
    }

    const validRoles = ['EMPLOYEE', 'HR', 'ADMIN'];
    const userRole = validRoles.includes(role.toUpperCase()) ? role.toUpperCase() : 'EMPLOYEE';

    // Check existing email or employee ID
    const existingEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
    if (existingEmail) {
      throw { name: 'ValidationError', message: 'Email address is already registered' };
    }

    const existingEmpId = db.prepare('SELECT id FROM users WHERE employee_id = ?').get(employeeId.trim());
    if (existingEmpId) {
      throw { name: 'ValidationError', message: 'Employee ID is already registered' };
    }

    const userId = `usr_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const hashedPassword = await hashPassword(password);
    const verificationToken = `verify_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Derive names if empty
    const derivedFirstName = firstName || email.split('@')[0] || 'Employee';
    const derivedLastName = lastName || 'Member';

    // Insert user
    db.prepare(`
      INSERT INTO users (id, employee_id, email, password_hash, role, is_email_verified, verification_token)
      VALUES (?, ?, ?, ?, ?, 0, ?)
    `).run(userId, employeeId.trim(), email.toLowerCase().trim(), hashedPassword, userRole, verificationToken);

    // Insert profile
    db.prepare(`
      INSERT INTO employee_profiles (id, user_id, employee_id, first_name, last_name, department, designation)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(`prof_${userId}`, userId, employeeId.trim(), derivedFirstName, derivedLastName, 'General', userRole === 'HR' ? 'HR Officer' : 'Employee');

    // Insert default payroll record
    db.prepare(`
      INSERT OR IGNORE INTO payrolls (id, user_id, employee_id, basic_salary, allowances, deductions, net_salary)
      VALUES (?, ?, ?, 5000, 1000, 500, 5500)
    `).run(`p_${userId}`, userId, employeeId.trim());

    const userPayload = {
      id: userId,
      employeeId: employeeId.trim(),
      email: email.toLowerCase().trim(),
      name: `${derivedFirstName} ${derivedLastName}`.trim(),
      role: userRole,
      isEmailVerified: false
    };

    const token = generateToken(userPayload);

    return {
      user: userPayload,
      token,
      verificationToken
    };
  }

  static async loginUser({ email, password }) {
    const db = getDb();

    if (!email || !password) {
      throw { name: 'ValidationError', message: 'Email and password are required' };
    }

    const user = db.prepare(`
      SELECT u.id, u.employee_id, u.email, u.password_hash, u.role, u.is_email_verified,
             p.first_name, p.last_name
      FROM users u
      LEFT JOIN employee_profiles p ON u.id = p.user_id
      WHERE u.email = ?
    `).get(email.toLowerCase().trim());

    if (!user) {
      throw { name: 'UnauthorizedError', message: 'Invalid email or password' };
    }

    const isMatch = await comparePassword(password, user.password_hash);
    if (!isMatch) {
      throw { name: 'UnauthorizedError', message: 'Invalid email or password' };
    }

    const name = `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email.split('@')[0];

    const userPayload = {
      id: user.id,
      employeeId: user.employee_id,
      email: user.email,
      name,
      role: user.role,
      isEmailVerified: Boolean(user.is_email_verified)
    };

    const token = generateToken(userPayload);

    return {
      user: userPayload,
      token
    };
  }

  static async verifyEmail(token) {
    const db = getDb();

    if (!token) {
      throw { name: 'ValidationError', message: 'Verification token is required' };
    }

    const user = db.prepare('SELECT id FROM users WHERE verification_token = ?').get(token);
    if (!user) {
      throw { name: 'ValidationError', message: 'Invalid or expired verification token' };
    }

    db.prepare('UPDATE users SET is_email_verified = 1, verification_token = NULL WHERE id = ?').run(user.id);
    return { isEmailVerified: true };
  }

  static async getUserProfile(userId) {
    const db = getDb();

    const result = db.prepare(`
      SELECT u.id, u.employee_id as employeeId, u.email, u.role, u.is_email_verified as isEmailVerified,
             p.first_name as firstName, p.last_name as lastName,
             (p.first_name || ' ' || p.last_name) as name,
             p.department, p.designation, p.phone, p.address, p.avatar_url as avatarUrl
      FROM users u
      LEFT JOIN employee_profiles p ON u.id = p.user_id
      WHERE u.id = ?
    `).get(userId);

    if (!result) {
      throw { name: 'UnauthorizedError', message: 'User profile not found' };
    }

    result.isEmailVerified = Boolean(result.isEmailVerified);
    return result;
  }

  static async updateUserProfileByAdmin(userId, updates = {}) {
    const db = getDb();

    const { role, department, designation, phone, address, firstName, lastName } = updates;

    if (role) {
      const validRoles = ['EMPLOYEE', 'HR', 'ADMIN'];
      if (validRoles.includes(role.toUpperCase())) {
        db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role.toUpperCase(), userId);
      }
    }

    const profileUpdates = [];
    const params = [];

    if (department !== undefined) { profileUpdates.push('department = ?'); params.push(department); }
    if (designation !== undefined) { profileUpdates.push('designation = ?'); params.push(designation); }
    if (phone !== undefined) { profileUpdates.push('phone = ?'); params.push(phone); }
    if (address !== undefined) { profileUpdates.push('address = ?'); params.push(address); }
    if (firstName !== undefined) { profileUpdates.push('first_name = ?'); params.push(firstName); }
    if (lastName !== undefined) { profileUpdates.push('last_name = ?'); params.push(lastName); }

    if (profileUpdates.length > 0) {
      params.push(userId);
      db.prepare(`UPDATE employee_profiles SET ${profileUpdates.join(', ')} WHERE user_id = ?`).run(...params);
    }

    return this.getUserProfile(userId);
  }
}

export default AuthService;
