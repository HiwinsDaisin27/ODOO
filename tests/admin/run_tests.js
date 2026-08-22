process.env.NODE_ENV = 'test';

import fs from 'fs';
import path from 'path';
import { getDb } from '../../backend/core/database/db.js';
import * as authTests from './auth_authorization.test.js';
import * as employeeTests from './employee_admin.test.js';
import * as leaveTests from './leave_approval.test.js';
import * as payrollTests from './payroll_admin.test.js';

// Dynamically import the Express app to ensure process.env.NODE_ENV is set before evaluation
const { default: app } = await import('../../backend/server.js');

const runAllTests = async () => {
  console.log('==================================================');
  console.log(' Starting Dayflow Admin Module Integration Tests  ');
  console.log('==================================================\n');

  // Clean SQLite database file before running tests to prevent test state contamination
  const dbPath = path.resolve(process.cwd(), 'dayflow.db');
  if (fs.existsSync(dbPath)) {
    try {
      fs.unlinkSync(dbPath);
      console.log('Deleted old test database to clean slate.');
    } catch (err) {
      console.warn('Failed to delete old test database:', err.message);
    }
  }

  try {
    // Await SQLite initialization & seeding before starting test server
    getDb();
    console.log('SQLite database fully initialized for testing.');
  } catch (err) {
    console.error('Database initialization failed:', err);
    process.exit(1);
  }

  // Start server on test port 5001
  const server = app.listen(5001, async () => {
    console.log('Test Server started on port 5001.');
    let exitCode = 0;

    try {
      // Execute each module test suite sequentially
      await authTests.run();
      console.log('');
      
      await employeeTests.run();
      console.log('');
      
      await leaveTests.run();
      console.log('');
      
      await payrollTests.run();
      console.log('');

      console.log('==================================================');
      console.log('  🎉 SUCCESS: All Admin module unit tests passed!  ');
      console.log('==================================================');
    } catch (error) {
      console.error('\n❌ TEST FAILED:');
      console.error(error.message);
      console.error('==================================================');
      exitCode = 1;
    } finally {
      // Close Server and exit
      server.close(() => {
        console.log('Test Server stopped.');
        process.exit(exitCode);
      });
    }
  });
};

runAllTests();
