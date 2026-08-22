<<<<<<< HEAD
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

let dbInstance = null;

/**
 * Returns the active SQLite database instance.
 */
const getDb = () => {
  if (!dbInstance) {
    const dbPath = path.resolve(__dirname, '../../data/dayflow.db');
    const parentDir = path.dirname(dbPath);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    dbInstance = new sqlite3.Database(dbPath);
  }
  return dbInstance;
};

/**
 * Initializes database schemas and inserts mock data for testing.
 */
const initDb = () => {
  return new Promise((resolve, reject) => {
    const db = getDb();
    
    db.serialize(() => {
      // 1. Create Users Table (Owned by Agent 1, required for FK relations)
      db.run(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          role TEXT NOT NULL,
          name TEXT
        )
      `, (err) => {
        if (err) return reject(err);
      });

      // 2. Create Leave Requests Table (Owned by Agent 3)
      db.run(`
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
        )
      `, (err) => {
        if (err) return reject(err);
      });

      // 3. Create Payroll Table (Owned by Agent 3)
      db.run(`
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
        )
      `, (err) => {
        if (err) return reject(err);
      });

      // 4. Create Attendance Table (For complete dashboard independent operation)
      db.run(`
        CREATE TABLE IF NOT EXISTS attendance (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          employee_id TEXT NOT NULL,
          date TEXT NOT NULL,
          check_in TEXT,
          check_out TEXT,
          status TEXT CHECK(status IN ('PRESENT', 'ABSENT', 'HALF-DAY', 'LEAVE')),
          remarks TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `, (err) => {
        if (err) return reject(err);
      });

      // 5. Seed initial mock data for independent testing
      const stmtUser = db.prepare("INSERT OR IGNORE INTO users (id, email, password, role, name) VALUES (?, ?, ?, ?, ?)");
      stmtUser.run("u-1", "admin@dayflow.com", "password123", "ADMIN", "Alice Johnson");
      stmtUser.run("u-2", "jane.smith@dayflow.com", "password123", "EMPLOYEE", "Jane Smith");
      stmtUser.run("u-3", "hr@dayflow.com", "password123", "HR", "Robert Davis");
      stmtUser.run("u-4", "bob.lee@dayflow.com", "password123", "EMPLOYEE", "Bob Lee");
      stmtUser.finalize();

      const stmtPayroll = db.prepare("INSERT OR IGNORE INTO payrolls (id, user_id, employee_id, basic_salary, allowances, deductions, net_salary) VALUES (?, ?, ?, ?, ?, ?, ?)");
      stmtPayroll.run("p-1", "u-1", "EMP-001", 8500, 2000, 800, 9700);
      stmtPayroll.run("p-2", "u-2", "EMP-002", 6000, 1500, 500, 7000);
      stmtPayroll.run("p-3", "u-3", "EMP-003", 5500, 1200, 400, 6300);
      stmtPayroll.run("p-4", "u-4", "EMP-004", 4000, 800, 300, 4500);
      stmtPayroll.finalize();

      const stmtLeave = db.prepare("INSERT OR IGNORE INTO leave_requests (id, user_id, employee_id, leave_type, start_date, end_date, reason, status, admin_comments) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
      stmtLeave.run("lv-1", "u-2", "EMP-002", "SICK", "2026-08-25", "2026-08-26", "Medical checkup appointment", "PENDING", null);
      stmtLeave.run("lv-2", "u-4", "EMP-004", "PAID", "2026-09-10", "2026-09-15", "Family vacation", "PENDING", null);
      stmtLeave.run("lv-3", "u-2", "EMP-002", "UNPAID", "2026-08-10", "2026-08-11", "Personal urgent work", "APPROVED", "Approved by Robert (HR)");
      stmtLeave.finalize();

      const stmtAtt = db.prepare("INSERT OR IGNORE INTO attendance (id, user_id, employee_id, date, check_in, check_out, status, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
      stmtAtt.run("att-1", "u-1", "EMP-001", "2026-08-22", "08:55:00", "17:30:00", "PRESENT", "On-time");
      stmtAtt.run("att-2", "u-2", "EMP-002", "2026-08-22", "09:02:14", "18:05:43", "PRESENT", "On-time arrival");
      stmtAtt.run("att-3", "u-3", "EMP-003", "2026-08-22", "08:45:00", "17:00:00", "PRESENT", "Early check-in");
      stmtAtt.run("att-4", "u-4", "EMP-004", "2026-08-22", null, null, "ABSENT", "Unexcused absence");
      stmtAtt.finalize((finalizeErr) => {
        if (finalizeErr) return reject(finalizeErr);
        resolve();
      });
    });
  });
};

module.exports = {
  getDb,
  initDb
};
=======
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';

let dbInstance = null;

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

  // Initialize foundational tables owned by Agent 1
  db.exec(`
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
  `);

  dbInstance = db;
  return db;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
>>>>>>> origin/feature/agent-2-employee-module
