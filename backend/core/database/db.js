import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';

let dbInstance = null;

/**
 * Returns the active SQLite DatabaseSync instance.
 */
export function getDb(customPath) {
  if (dbInstance && (!customPath || customPath === ':memory:')) {
    return dbInstance;
  }

  const dbPath = customPath || (process.env.NODE_ENV === 'test' ? ':memory:' : path.resolve(process.cwd(), 'dayflow.db'));
  
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  
  // Enable foreign keys
  db.exec('PRAGMA foreign_keys = ON;');

  // Initialize all module schemas synchronously
  db.exec(`
    -- 1. Create Users Table (Owned by Agent 1)
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      employee_id TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('EMPLOYEE', 'HR', 'ADMIN')),
      is_email_verified INTEGER DEFAULT 0,
      verification_token TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- 2. Create Employee Profiles Table (Owned by Agent 1)
    CREATE TABLE IF NOT EXISTS employee_profiles (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      employee_id TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      department TEXT DEFAULT 'General HR',
      designation TEXT DEFAULT 'Staff',
      phone TEXT,
      address TEXT,
      avatar_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 3. Create Leave Requests Table (Owned by Agent 3)
    CREATE TABLE IF NOT EXISTS leave_requests (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      employee_id TEXT NOT NULL,
      leave_type TEXT CHECK(leave_type IN ('PAID', 'SICK', 'UNPAID')),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      reason TEXT,
      status TEXT DEFAULT 'PENDING' CHECK(status IN ('PENDING', 'APPROVED', 'REJECTED')),
      admin_comments TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 4. Create Payroll Table (Owned by Agent 3)
    CREATE TABLE IF NOT EXISTS payrolls (
      id TEXT PRIMARY KEY,
      user_id TEXT UNIQUE NOT NULL,
      employee_id TEXT UNIQUE NOT NULL,
      basic_salary REAL NOT NULL DEFAULT 0.0,
      allowances REAL DEFAULT 0.0,
      deductions REAL DEFAULT 0.0,
      net_salary REAL DEFAULT 0.0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- 5. Create Attendance Table (Combined Agent 2 & Agent 3 fields for compatibility)
    CREATE TABLE IF NOT EXISTS attendance (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      employee_id TEXT NOT NULL,
      date TEXT NOT NULL,
      check_in TEXT,
      check_out TEXT,
      check_in_time DATETIME,
      check_out_time DATETIME,
      status TEXT CHECK(status IN ('PRESENT', 'ABSENT', 'HALF-DAY', 'HALF_DAY', 'LEAVE')),
      remarks TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  // Seed default records if empty
  const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get();
  if (userCount.count === 0) {
    console.log("Seeding SQLite database with default user profiles...");
    db.exec(`
      -- Default profiles & credentials (hashed password: 'password123' / 'Password123!')
      INSERT OR IGNORE INTO users (id, employee_id, email, password_hash, role, is_email_verified) VALUES
      ('u-1', 'EMP-001', 'admin@dayflow.com', '$2a$10$tZptpQYw2Vv/P6Q0dIuFke8fB/X2b.R79T0L2.fS7XJ/P5ZJ9bKmq', 'ADMIN', 1),
      ('u-2', 'EMP-002', 'jane.smith@dayflow.com', '$2a$10$tZptpQYw2Vv/P6Q0dIuFke8fB/X2b.R79T0L2.fS7XJ/P5ZJ9bKmq', 'EMPLOYEE', 1),
      ('u-3', 'EMP-003', 'hr@dayflow.com', '$2a$10$tZptpQYw2Vv/P6Q0dIuFke8fB/X2b.R79T0L2.fS7XJ/P5ZJ9bKmq', 'HR', 1),
      ('u-4', 'EMP-004', 'bob.lee@dayflow.com', '$2a$10$tZptpQYw2Vv/P6Q0dIuFke8fB/X2b.R79T0L2.fS7XJ/P5ZJ9bKmq', 'EMPLOYEE', 1),
      ('usr_emp_001', 'EMP-011', 'employee@dayflow.hr', '$2a$10$tZptpQYw2Vv/P6Q0dIuFke8fB/X2b.R79T0L2.fS7XJ/P5ZJ9bKmq', 'EMPLOYEE', 1),
      ('usr_hr_002', 'EMP-012', 'hr@dayflow.hr', '$2a$10$tZptpQYw2Vv/P6Q0dIuFke8fB/X2b.R79T0L2.fS7XJ/P5ZJ9bKmq', 'HR', 1),
      ('usr_admin_000', 'EMP-010', 'admin@dayflow.hr', '$2a$10$tZptpQYw2Vv/P6Q0dIuFke8fB/X2b.R79T0L2.fS7XJ/P5ZJ9bKmq', 'ADMIN', 1);

      INSERT OR IGNORE INTO employee_profiles (id, user_id, employee_id, first_name, last_name, department, designation) VALUES
      ('prof_u-1', 'u-1', 'EMP-001', 'Alice', 'Johnson', 'Executive', 'Admin'),
      ('prof_u-2', 'u-2', 'EMP-002', 'Jane', 'Smith', 'Engineering', 'Developer'),
      ('prof_u-3', 'u-3', 'EMP-003', 'Robert', 'Davis', 'Human Resources', 'HR Officer'),
      ('prof_u-4', 'u-4', 'EMP-004', 'Bob', 'Lee', 'Engineering', 'Developer'),
      ('prof_usr_emp_001', 'usr_emp_001', 'EMP-011', 'Alex', 'Morgan', 'Engineering', 'Software Engineer'),
      ('prof_usr_hr_002', 'usr_hr_002', 'EMP-012', 'Sarah', 'Jenkins', 'Human Resources', 'HR Officer'),
      ('prof_usr_admin_000', 'usr_admin_000', 'EMP-010', 'System', 'Administrator', 'Executive', 'HR System Admin');

      INSERT OR IGNORE INTO payrolls (id, user_id, employee_id, basic_salary, allowances, deductions, net_salary) VALUES
      ('p-1', 'u-1', 'EMP-001', 8500, 2000, 800, 9700),
      ('p-2', 'u-2', 'EMP-002', 6000, 1500, 500, 7000),
      ('p-3', 'u-3', 'EMP-003', 5500, 1200, 400, 6300),
      ('p-4', 'u-4', 'EMP-004', 4000, 800, 300, 4500),
      ('p-5', 'usr_emp_001', 'EMP-011', 6000, 1500, 500, 7000),
      ('p-6', 'usr_hr_002', 'EMP-012', 5500, 1200, 400, 6300),
      ('p-7', 'usr_admin_000', 'EMP-010', 8500, 2000, 800, 9700);

      INSERT OR IGNORE INTO leave_requests (id, user_id, employee_id, leave_type, start_date, end_date, reason, status, admin_comments) VALUES
      ('lv-1', 'u-2', 'EMP-002', 'SICK', '2026-08-25', '2026-08-26', 'Medical checkup appointment', 'PENDING', NULL),
      ('lv-2', 'u-4', 'EMP-004', 'PAID', '2026-09-10', '2026-09-15', 'Family vacation', 'PENDING', NULL),
      ('lv-3', 'u-2', 'EMP-002', 'UNPAID', '2026-08-10', '2026-08-11', 'Personal urgent work', 'APPROVED', 'Approved by Robert (HR)'),
      ('lv-4', 'usr_emp_001', 'EMP-011', 'SICK', '2026-08-25', '2026-08-26', 'Medical checkup appointment', 'PENDING', NULL);

      INSERT OR IGNORE INTO attendance (id, user_id, employee_id, date, check_in, check_out, status, remarks) VALUES
      ('att-1', 'u-1', 'EMP-001', '2026-08-22', '08:55:00', '17:30:00', 'PRESENT', 'On-time'),
      ('att-2', 'u-2', 'EMP-002', '2026-08-22', '09:02:14', '18:05:43', 'PRESENT', 'On-time arrival'),
      ('att-3', 'u-3', 'EMP-003', '2026-08-22', '08:45:00', '17:00:00', 'PRESENT', 'Early check-in'),
      ('att-4', 'u-4', 'EMP-004', '2026-08-22', NULL, NULL, 'ABSENT', 'Unexcused absence'),
      ('att-5', 'usr_emp_001', 'EMP-011', '2026-08-22', '09:02:14', '18:05:43', 'PRESENT', 'On-time arrival');
    `);
  }

  dbInstance = db;
  return db;
}

/**
 * Closes the active database connection.
 */
export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

/**
 * Legacy support for commonJS dependencies
 */
export function initDb() {
  return Promise.resolve();
}
