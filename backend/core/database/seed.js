import bcrypt from 'bcryptjs';
import { getDb } from './db.js';

export async function seedDatabase() {
  const db = getDb();
  console.log('🌱 Seeding Dayflow foundational user accounts...');

  const defaultPassword = 'Password123!';
  const hashedPassword = await bcrypt.hash(defaultPassword, 10);

  const seedUsers = [
    {
      id: 'usr_emp_001',
      employeeId: 'EMP-001',
      email: 'employee@dayflow.hr',
      passwordHash: hashedPassword,
      role: 'EMPLOYEE',
      isEmailVerified: 1,
      firstName: 'Alex',
      lastName: 'Morgan',
      department: 'Engineering',
      designation: 'Software Engineer'
    },
    {
      id: 'usr_hr_002',
      employeeId: 'EMP-002',
      email: 'hr@dayflow.hr',
      passwordHash: hashedPassword,
      role: 'HR',
      isEmailVerified: 1,
      firstName: 'Sarah',
      lastName: 'Jenkins',
      department: 'Human Resources',
      designation: 'HR Officer'
    },
    {
      id: 'usr_admin_000',
      employeeId: 'EMP-000',
      email: 'admin@dayflow.hr',
      passwordHash: hashedPassword,
      role: 'ADMIN',
      isEmailVerified: 1,
      firstName: 'System',
      lastName: 'Administrator',
      department: 'Executive',
      designation: 'HR System Admin'
    }
  ];

  const insertUser = db.prepare(`
    INSERT OR REPLACE INTO users (id, employee_id, email, password_hash, role, is_email_verified, verification_token)
    VALUES (?, ?, ?, ?, ?, ?, NULL)
  `);

  const insertProfile = db.prepare(`
    INSERT OR REPLACE INTO employee_profiles (id, user_id, employee_id, first_name, last_name, department, designation)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const user of seedUsers) {
    insertUser.run(
      user.id,
      user.employeeId,
      user.email,
      user.passwordHash,
      user.role,
      user.isEmailVerified
    );

    insertProfile.run(
      `prof_${user.id}`,
      user.id,
      user.employeeId,
      user.firstName,
      user.lastName,
      user.department,
      user.designation
    );
  }

  console.log('✅ Seed completed successfully!');
}

// Execute directly if run via CLI
if (process.argv[1]?.includes('seed.js')) {
  seedDatabase().catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  });
}
