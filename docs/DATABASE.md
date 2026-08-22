# Dayflow Database Architecture & Schema Specification

## 1. Entity Relationship Diagram (ERD)

```
+------------------------------------+
|               Users                |
+------------------------------------+
| id (PK, TEXT)                      |
| employeeId (UNIQUE, TEXT)          |
| email (UNIQUE, TEXT)               |
| passwordHash (TEXT)                |
| role (TEXT: EMPLOYEE | HR | ADMIN) |
| isEmailVerified (BOOLEAN)          |
| verificationToken (TEXT)           |
| createdAt (DATETIME)               |
| updatedAt (DATETIME)               |
+------------------------------------+
                 |
                 | 1:1
                 v
+------------------------------------+
|        Employee Profiles           |
+------------------------------------+
| id (PK, TEXT)                      |
| userId (FK -> Users.id)            |
| employeeId (FK -> Users.employeeId)|
| firstName (TEXT)                   |
| lastName (TEXT)                    |
| department (TEXT)                  |
| designation (TEXT)                 |
| phone (TEXT)                       |
| address (TEXT)                     |
| avatarUrl (TEXT)                   |
+------------------------------------+
        |                  |                 |
        | 1:N              | 1:N             | 1:1
        v                  v                 v
+---------------+  +---------------+  +---------------+
|  Attendance   |  |     Leave     |  |    Payroll    |
| (Agent 2 Owned|  | (Agent 3 Owned|  | (Agent 3 Owned|
+---------------+  +---------------+  +---------------+
```

## 2. Table Specifications (Agent 1 Owned)

### `users` Table
```sql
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
```

### `employee_profiles` Table
```sql
CREATE TABLE IF NOT EXISTS employee_profiles (
  id TEXT PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  employee_id TEXT UNIQUE NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  department TEXT DEFAULT 'General',
  designation TEXT DEFAULT 'Employee',
  phone TEXT,
  address TEXT,
  avatar_url TEXT,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## 3. FK Slots & Shared Identifiers for Agents 2 & 3
- All business tables (`attendance`, `leave_requests`, `payrolls`) created by Agents 2 & 3 MUST link back to `users.id` or `users.employee_id`.
