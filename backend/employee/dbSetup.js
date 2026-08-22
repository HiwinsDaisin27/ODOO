// Database Initialization Script for Employee Module (Agent 2)
// Assumes 'pg' is configured in a higher-level db.js or passed in

const setupEmployeeDatabase = async (client) => {
  try {
    console.log("Setting up Employee Module tables...");

    // Create Attendance Table
    await client.query(`
      CREATE TABLE IF NOT EXISTS attendance (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        employee_id TEXT NOT NULL,
        date TEXT NOT NULL, -- YYYY-MM-DD
        check_in_time DATETIME,
        check_out_time DATETIME,
        status TEXT CHECK(status IN ('PRESENT', 'ABSENT', 'HALF_DAY', 'LEAVE')),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    
    // Note: Leave and Payroll tables would also be created here according to schema contracts.
    
    console.log("Employee Module tables setup complete.");
  } catch (error) {
    console.error("Error setting up Employee Module database tables:", error);
    throw error;
  }
};

module.exports = { setupEmployeeDatabase };
