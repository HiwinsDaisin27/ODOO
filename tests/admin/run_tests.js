const fs = require('fs');
const path = require('path');
const app = require('../../server');
const { initDb } = require('../../backend/core/database/db');
const authTests = require('./auth_authorization.test');
const employeeTests = require('./employee_admin.test');
const leaveTests = require('./leave_approval.test');
const payrollTests = require('./payroll_admin.test');

const runAllTests = async () => {
  console.log('==================================================');
  console.log(' Starting Dayflow Admin Module Integration Tests  ');
  console.log('==================================================\n');

  // Clean SQLite database file before running tests to prevent test state contamination
  const dbPath = path.resolve(__dirname, '../../backend/data/dayflow.db');
  if (fs.existsSync(dbPath)) {
    try {
      fs.unlinkSync(dbPath);
      console.log('Deleted old test database to clean slate.');
    } catch (err) {
      console.warn('Failed to delete old test database:', err.message);
    }
  }

  try {
    // Await full SQLite initialization & seeding before starting test server
    await initDb();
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
