import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { getDb, closeDb } from '../backend/core/database/db.js';
import { seedDatabase } from '../backend/core/database/seed.js';
import { AuthService } from '../backend/core/auth/authService.js';
import { verifyToken } from '../backend/core/security/jwt.js';

describe('Dayflow Agent 1 — Authentication & Security Test Suite', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    const db = getDb(':memory:');
    await seedDatabase();
  });

  after(() => {
    closeDb();
  });

  it('1. Seed database should contain 3 initial accounts (Employee, HR, Admin)', () => {
    const db = getDb(':memory:');
    const users = db.prepare('SELECT email, role, employee_id FROM users ORDER BY email').all();
    assert.equal(users.length, 3);
    
    const admin = users.find(u => u.email === 'admin@dayflow.hr');
    assert.ok(admin);
    assert.equal(admin.role, 'ADMIN');
    assert.equal(admin.employee_id, 'EMP-000');

    const employee = users.find(u => u.email === 'employee@dayflow.hr');
    assert.ok(employee);
    assert.equal(employee.role, 'EMPLOYEE');

    const hr = users.find(u => u.email === 'hr@dayflow.hr');
    assert.ok(hr);
    assert.equal(hr.role, 'HR');
  });

  it('2. Sign In with valid employee credentials should return user identity and JWT token', async () => {
    const result = await AuthService.loginUser({
      email: 'employee@dayflow.hr',
      password: 'Password123!'
    });

    assert.ok(result.token);
    assert.equal(result.user.email, 'employee@dayflow.hr');
    assert.equal(result.user.role, 'EMPLOYEE');
    assert.equal(result.user.employeeId, 'EMP-001');

    const decoded = verifyToken(result.token);
    assert.equal(decoded.email, 'employee@dayflow.hr');
    assert.equal(decoded.role, 'EMPLOYEE');
  });

  it('3. Sign In with invalid password should fail with Unauthorized error', async () => {
    await assert.rejects(
      async () => {
        await AuthService.loginUser({
          email: 'employee@dayflow.hr',
          password: 'WrongPassword!'
        });
      },
      (err) => {
        assert.equal(err.name, 'UnauthorizedError');
        assert.equal(err.message, 'Invalid email or password');
        return true;
      }
    );
  });

  it('4. Sign Up should register new user and profile with hashed password', async () => {
    const newUserData = {
      employeeId: 'EMP-999',
      email: 'new.member@dayflow.hr',
      password: 'SecurePassword123!',
      role: 'EMPLOYEE',
      firstName: 'John',
      lastName: 'Doe'
    };

    const result = await AuthService.registerUser(newUserData);
    assert.ok(result.token);
    assert.ok(result.verificationToken);
    assert.equal(result.user.email, 'new.member@dayflow.hr');
    assert.equal(result.user.employeeId, 'EMP-999');

    // Verify database record
    const profile = await AuthService.getUserProfile(result.user.id);
    assert.equal(profile.firstName, 'John');
    assert.equal(profile.lastName, 'Doe');
    assert.equal(profile.employeeId, 'EMP-999');
  });

  it('5. Sign Up with duplicate email should be rejected', async () => {
    await assert.rejects(
      async () => {
        await AuthService.registerUser({
          employeeId: 'EMP-888',
          email: 'employee@dayflow.hr',
          password: 'Password123!'
        });
      },
      (err) => {
        assert.equal(err.name, 'ValidationError');
        assert.equal(err.message, 'Email address is already registered');
        return true;
      }
    );
  });

  it('6. Email verification token flow should mark email as verified', async () => {
    const signup = await AuthService.registerUser({
      employeeId: 'EMP-777',
      email: 'verify.test@dayflow.hr',
      password: 'Password123!'
    });

    const verifyResult = await AuthService.verifyEmail(signup.verificationToken);
    assert.equal(verifyResult.isEmailVerified, true);

    const userProfile = await AuthService.getUserProfile(signup.user.id);
    assert.equal(userProfile.isEmailVerified, true);
  });

  it('7. Admin should be able to update employee department and designation in real-time', async () => {
    const loginRes = await AuthService.loginUser({
      email: 'employee@dayflow.hr',
      password: 'Password123!'
    });

    const updated = await AuthService.updateUserProfileByAdmin(loginRes.user.id, {
      department: 'Lead Architecture',
      designation: 'Senior Lead Specialist'
    });

    assert.equal(updated.department, 'Lead Architecture');
    assert.equal(updated.designation, 'Senior Lead Specialist');

    // Fetch profile dynamically
    const freshProfile = await AuthService.getUserProfile(loginRes.user.id);
    assert.equal(freshProfile.department, 'Lead Architecture');
    assert.equal(freshProfile.designation, 'Senior Lead Specialist');
  });
});
